"use client";
import { useState } from "react";
import { Download, Printer } from "lucide-react";
import { toCents, sumMoney, formatMoney, decimal, percentage } from "@/lib/finance/money";
import type { PropertyReport, TenantBalance } from "@/lib/services/reports";
const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const field="rounded-xl border border-black/10 bg-white px-4 py-3 text-sm";
const button="inline-flex items-center gap-2 rounded-full bg-[#101c18] px-5 py-3 text-sm text-[#c9edb4]";
function totals(rows: PropertyReport[]) {
  const billed=sumMoney(rows.map(r=>r.billed)), allocated=sumMoney(rows.map(r=>r.allocated)), received=sumMoney(rows.map(r=>r.cash_received)), incurred=sumMoney(rows.map(r=>r.expenses_incurred)), spent=sumMoney(rows.map(r=>r.cash_expenses));
  return {billed,allocated,received,incurred,spent,outstanding:billed-allocated,net:received-spent};
}
function csv(filename:string,rows:(string|bigint)[][]) {
  const content=rows.map(row=>row.map(cell=>{
    let value=typeof cell==="bigint"?decimal(cell):cell;
    if(typeof cell==="string" && /^[\s\uFEFF]*[=+\-@\t\r\n]/.test(value)) value="'"+value;
    return `"${value.replace(/"/g,'""')}"`;
  }).join(",")).join("\r\n");
  const url=URL.createObjectURL(new Blob(["\uFEFF",content],{type:"text/csv;charset=utf-8"}));
  const a=document.createElement("a"); a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export default function ReportsWorkspace({year,initialMonth,properties,balances}:{year:number;initialMonth:string;properties:PropertyReport[];balances:TenantBalance[]}) {
  const [month,setMonth]=useState(initialMonth),[property,setProperty]=useState("all");
  const options=Array.from(new Map(properties.map(r=>[r.property_id,r.property_name])));
  const scope=properties.filter(r=>property==="all"||r.property_id===property);
  const rows=scope.filter(r=>month==="all"||r.period.slice(5,7)===month);
  const s=totals(rows);
  const detail=options.filter(([id])=>property==="all"||id===property).map(([id,name])=>({id,name,...totals(rows.filter(r=>r.property_id===id))}));
  const debts=balances.filter(r=>(property==="all"||r.property_id===property)&&(month==="all"||r.period.slice(5,7)===month)&&toCents(r.outstanding)>BigInt(0));
  const annual=months.map((name,i)=>({name,...totals(scope.filter(r=>Number(r.period.slice(5,7))===i+1))}));
  const max=Math.max(1,...annual.map(r=>Math.max(Number(r.billed),Number(r.received),Number(r.spent))));
  const label=month==="all"?`Full year ${year}`:`${months[Number(month)-1]} ${year}`;
  return <div id="rent360-report" className="space-y-8">
    <div className="flex flex-wrap gap-3 print:hidden">
      <select aria-label="Reporting month" className={field} value={month} onChange={e=>setMonth(e.target.value)}><option value="all">Full year</option>{months.map((m,i)=><option key={m} value={String(i+1).padStart(2,"0")}>{m}</option>)}</select>
      <select aria-label="Property" className={field} value={property} onChange={e=>setProperty(e.target.value)}><option value="all">All properties</option>{options.map(([id,n])=><option key={id} value={id}>{n}</option>)}</select>
      <button className={button} onClick={()=>csv(`rent360-properties-${year}-${month}.csv`,[["Property","Period","Billed","Allocated","Outstanding","Cash received","Incurred expenses","Matched expenditure","Net cash"],...detail.map(r=>[r.name,label,r.billed,r.allocated,r.outstanding,r.received,r.incurred,r.spent,r.net])])}><Download size={17}/> Export CSV</button>
      <button className={button} onClick={()=>window.print()}><Printer size={17}/> Print / PDF</button>
    </div>
    <section className="rounded-3xl bg-[#101c18] p-8 text-white print:bg-white print:text-black"><p className="text-xs uppercase tracking-widest text-[#c9edb4] print:text-black">Executive financial report</p><h2 className="mt-4 font-serif text-4xl">{label}</h2><p className="mt-2">{options.find(([id])=>id===property)?.[1]??"All developments"}</p><p className="mt-8 text-sm opacity-70">Net classified cash movement</p><p className="mt-2 text-4xl text-[#c9edb4] print:text-black">{formatMoney(s.net)}</p><p className="mt-6 text-sm">Cash receipts: {formatMoney(s.received)} · Collection rate: {percentage(s.allocated,s.billed)}</p></section>
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{([{label:"Rent billed",v:s.billed},{label:"Allocated rent",v:s.allocated},{label:"Outstanding invoices",v:s.outstanding},{label:"Past-due balance",v:sumMoney(debts.filter(r=>r.overdue).map(r=>r.outstanding))},{label:"Expenses incurred",v:s.incurred},{label:"Matched cash expenditure",v:s.spent}]).map(r=><article key={r.label} className="rounded-2xl bg-white p-6 print:border"><p className="text-xs text-gray-500">{r.label}</p><p className="mt-4 text-2xl font-semibold text-[#36513e]">{formatMoney(r.v)}</p></article>)}</section>
    <p className="text-xs text-gray-600">Invoice balances reflect current allocations, not historical month-end snapshots. Cash uses bank posting dates. Net classified cash is not accounting profit or a bank balance.</p>
    <section className="rounded-3xl bg-white p-6 space-y-5"><h2 className="font-serif text-3xl">Annual financial trends · {year}</h2><p className="text-xs text-gray-500">All 12 months for the selected property. Zero means no recorded activity.</p>{annual.map(r=><div key={r.name} className="grid gap-2 sm:grid-cols-[90px_1fr]"><p className="text-sm">{r.name}</p><div className="space-y-2">{[{n:"Billed",v:r.billed,c:"bg-[#91b59c]"},{n:"Received",v:r.received,c:"bg-[#36513e]"},{n:"Cash costs",v:r.spent,c:"bg-[#b9915d]"}].map(b=><div key={b.n} className="flex items-center gap-3 text-xs"><span className="w-20">{b.n}</span><div className="h-2 flex-1 rounded-full bg-[#edf0e9]"><div className={`h-full rounded-full ${b.c}`} style={{width:`${Math.max(0,Number(b.v)/max*100)}%`}}/></div><span className="w-32 text-right">{formatMoney(b.v)}</span></div>)}</div></div>)}</section>
    <section className="space-y-4"><h2 className="font-serif text-3xl">Property financial performance</h2><div className="overflow-x-auto rounded-2xl bg-white p-5 print:overflow-visible"><table className="w-full min-w-[950px] text-left text-sm print:min-w-0 print:text-[9px]"><thead><tr>{["Property","Billed","Allocated","Outstanding","Cash receipts","Cash costs","Net cash"].map(h=><th key={h} className="py-3 pr-3">{h}</th>)}</tr></thead><tbody>{detail.map(r=><tr key={r.id} className="border-t border-gray-100"><td className="py-4 pr-3">{r.name}</td>{[r.billed,r.allocated,r.outstanding,r.received,r.spent,r.net].map((v,i)=><td key={i} className="py-4 pr-3">{formatMoney(v)}</td>)}</tr>)}</tbody></table></div></section>
    <section className="space-y-4"><div className="flex flex-wrap justify-between gap-3"><h2 className="font-serif text-3xl">Outstanding tenant balances</h2><button className={`${button} print:hidden`} onClick={()=>csv(`rent360-balances-${year}-${month}.csv`,[["Invoice","Tenant","Property","Unit","Period","Due date","Billed","Paid","Outstanding","Overdue"],...debts.map(r=>[`INV-${r.invoice_id}`,r.tenant_name,r.property_name,r.unit_code,r.period,r.due_date,toCents(r.billed),toCents(r.paid),toCents(r.outstanding),r.overdue?"Yes":"No"])])}><Download size={17}/> Export balances</button></div><div className="overflow-x-auto rounded-2xl bg-white p-5 print:overflow-visible"><table className="w-full min-w-[800px] text-left text-sm print:min-w-0 print:text-[9px]"><thead><tr>{["Tenant / Unit","Period","Billed","Paid","Balance","Status"].map(h=><th key={h} className="py-3 pr-3">{h}</th>)}</tr></thead><tbody>{debts.map(r=><tr key={r.invoice_id} className="border-t border-gray-100"><td className="py-4 pr-3">{r.tenant_name}<p className="text-xs">{r.property_name} / {r.unit_code}</p></td><td>{r.period.slice(0,7)}</td>{[r.billed,r.paid,r.outstanding].map((v,i)=><td key={i}>{formatMoney(toCents(v))}</td>)}<td>{r.overdue?"Past due":"Outstanding"}</td></tr>)}</tbody></table>{!debts.length&&<p className="py-8 text-center text-sm text-gray-500">No outstanding invoices for this selection.</p>}</div></section>
    <footer className="text-xs text-gray-500">Rent360 — Internal management report. All amounts in KES.</footer>
  </div>;
}
