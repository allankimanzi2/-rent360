import "server-only";
import { getPool } from "@/lib/db";
import { requireOwner } from "@/lib/auth/session";
export interface PropertyReport {
  property_id: string; property_name: string; period: string;
  billed: string; allocated: string; cash_received: string;
  expenses_incurred: string; cash_expenses: string;
}
export interface TenantBalance {
  invoice_id: string; property_id: string; property_name: string; tenant_name: string;
  unit_code: string; period: string; due_date: string;
  billed: string; paid: string; outstanding: string; overdue: boolean;
}
export async function getExecutiveReport(year: number) {
  const user = await requireOwner();
  if (!Number.isInteger(year) || year < 1900 || year > 2100) throw new Error("Invalid reporting year");
  const args = [user.workspace_id, `${year}-01-01`, `${year+1}-01-01`];
  const client = await getPool().connect();
  try {
    await client.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
    const properties = await client.query<PropertyReport>(`
      WITH months AS (SELECT generate_series($2::date, $3::date - interval '1 month', interval '1 month')::date AS period),
      bills AS (
        SELECT i.id, i.period, i.amount, u.property_id
        FROM invoices i JOIN leases l ON l.id=i.lease_id AND l.workspace_id=i.workspace_id
        JOIN units u ON u.id=l.unit_id AND u.workspace_id=i.workspace_id
        WHERE i.workspace_id=$1
      ), events AS (
        SELECT property_id, period, amount AS billed, 0::numeric AS allocated, 0::numeric AS cash_received, 0::numeric AS expenses_incurred, 0::numeric AS cash_expenses FROM bills
        UNION ALL
        SELECT i.property_id,i.period,0,a.amount,0,0,0 FROM bills i JOIN active_payment_allocations a ON a.invoice_id=i.id AND a.workspace_id=$1
        UNION ALL
        SELECT i.property_id,date_trunc('month',b.posted_date)::date,0,0,a.amount,0,0 FROM bills i JOIN active_payment_allocations a ON a.invoice_id=i.id AND a.workspace_id=$1 JOIN bank_transactions b ON b.id=a.bank_transaction_id AND b.workspace_id=a.workspace_id WHERE b.amount>0
        UNION ALL
        SELECT e.property_id,date_trunc('month',e.incurred_date)::date,0,0,0,e.amount,0 FROM active_expenses e WHERE e.workspace_id=$1
        UNION ALL
        SELECT e.property_id,date_trunc('month',b.posted_date)::date,0,0,0,0,e.amount FROM active_expenses e JOIN bank_transactions b ON b.id=e.bank_transaction_id AND b.workspace_id=e.workspace_id WHERE e.workspace_id=$1 AND b.amount<0 AND e.amount=abs(b.amount)
      ), totals AS (
        SELECT property_id,period,sum(billed) billed,sum(allocated) allocated,sum(cash_received) cash_received,sum(expenses_incurred) expenses_incurred,sum(cash_expenses) cash_expenses
        FROM events WHERE period >= $2::date AND period < $3::date GROUP BY property_id,period
      )
      SELECT p.id::text property_id,p.name property_name,m.period::text,
        coalesce(t.billed,0)::text billed,coalesce(t.allocated,0)::text allocated,
        coalesce(t.cash_received,0)::text cash_received,coalesce(t.expenses_incurred,0)::text expenses_incurred,coalesce(t.cash_expenses,0)::text cash_expenses
      FROM properties p CROSS JOIN months m LEFT JOIN totals t ON t.property_id=p.id AND t.period=m.period
      WHERE p.workspace_id=$1 ORDER BY m.period,p.name,p.id`, args);
    const balances = await client.query<TenantBalance>(`
      SELECT i.id::text invoice_id,p.id::text property_id,p.name property_name,t.name tenant_name,u.code unit_code,
        i.period::text,i.due_date::text,i.amount::text billed,coalesce(sum(a.amount),0)::text paid,
        (i.amount-coalesce(sum(a.amount),0))::text outstanding,
        (i.due_date < (now() AT TIME ZONE 'Africa/Nairobi')::date AND i.amount>coalesce(sum(a.amount),0)) overdue
      FROM invoices i JOIN leases l ON l.id=i.lease_id AND l.workspace_id=i.workspace_id
      JOIN units u ON u.id=l.unit_id AND u.workspace_id=i.workspace_id
      JOIN properties p ON p.id=u.property_id AND p.workspace_id=i.workspace_id
      JOIN tenants t ON t.id=l.tenant_id AND t.workspace_id=i.workspace_id
      LEFT JOIN active_payment_allocations a ON a.invoice_id=i.id AND a.workspace_id=i.workspace_id
      WHERE i.workspace_id=$1 AND i.period >= $2::date AND i.period < $3::date
      GROUP BY i.id,p.id,t.name,u.code ORDER BY i.period DESC,t.name`,args);
    await client.query("COMMIT");
    return {properties:properties.rows,balances:balances.rows};
  } catch(error) { await client.query("ROLLBACK").catch(()=>{}); throw error; }
  finally { client.release(); }
}
