"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { getPool } from "@/lib/db";
import { requireOwner } from "@/lib/auth/session";
import { parseCSV } from "@/lib/banking/csv";

export interface BankingState {
  error: string | null;
  message: string | null;
  imported: number;
  duplicates: number;
}

const empty = {
  error: null,
  message: null,
  imported: 0,
  duplicates: 0,
};

const accountSchema = z.object({
  bank_name: z.string().trim().min(2).max(100),
  label: z.string().trim().min(2).max(100),
  last_four: z.string().regex(/^\d{4}$/),
});

const idSchema = z.string().refine(id =>
  /^[1-9][0-9]{0,18}$/.test(id) &&
  BigInt(id) <= BigInt("9223372036854775807")
);

const dateSchema = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(value => {
    const date = new Date(`${value}T00:00:00Z`);

    return !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value &&
      value >= "1900-01-01";
  });

const transactionSchema = z.object({
  external_id: z.string().trim().min(1).max(150),

  posted_date: dateSchema,

  amount: z.string()
    .trim()
    .regex(/^-?\d{1,12}(\.\d{1,2})?$/)
    .refine(value => Number(value) !== 0),

  narration: z.string().trim().max(1000),
});

export async function createBankAccount(
  previousState: BankingState,
  formData: FormData
): Promise<BankingState> {
  void previousState;

  const user = await requireOwner();

  const parsed = accountSchema.safeParse({
    bank_name: formData.get("bank_name"),
    label: formData.get("label"),
    last_four: formData.get("last_four"),
  });

  if (!parsed.success) {
    return {
      ...empty,
      error: "Check the bank name, label and last four digits.",
    };
  }

  const account = parsed.data;

  try {
    await getPool().query(`
      INSERT INTO bank_accounts (
        workspace_id,
        bank_name,
        label,
        last_four
      )
      VALUES ($1, $2, $3, $4)
    `, [
      user.workspace_id,
      account.bank_name,
      account.label,
      account.last_four,
    ]);

    revalidatePath("/dashboard/banking");

    return {
      ...empty,
      message: "Bank account registered successfully.",
    };
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      return {
        ...empty,
        error: "An account with this bank and label already exists.",
      };
    }

    console.error("Bank account creation failed:", error);

    return {
      ...empty,
      error: "Unable to register the bank account.",
    };
  }
}

export async function importBankStatement(
  previousState: BankingState,
  formData: FormData
): Promise<BankingState> {
  void previousState;

  const user = await requireOwner();

  const accountId = idSchema.safeParse(
    formData.get("account_id")
  );

  const file = formData.get("statement");

  if (
    !accountId.success ||
    !(file instanceof File) ||
    file.size === 0 ||
    file.size > 500000 ||
    !file.name.toLowerCase().endsWith(".csv")
  ) {
    return {
      ...empty,
      error: "Select an account and a CSV file below 500 KB.",
    };
  }

  let rows: string[][];

  try {
    rows = parseCSV(await file.text());
  } catch {
    return {
      ...empty,
      error: "Invalid CSV formatting.",
    };
  }

  const header = rows.shift()?.map(
    value => value.trim().toLowerCase()
  );

  const expected = [
    "external_id",
    "posted_date",
    "amount",
    "narration",
  ];

  if (
    !header ||
    header.length !== expected.length ||
    !expected.every(
      (value, index) => header[index] === value
    )
  ) {
    return {
      ...empty,
      error: "Incorrect CSV headers. Use the provided template.",
    };
  }

  if (rows.length === 0 || rows.length > 5000) {
    return {
      ...empty,
      error: "Import between 1 and 5,000 transactions.",
    };
  }

  const transactions: z.infer<
    typeof transactionSchema
  >[] = [];

  for (let index = 0; index < rows.length; index++) {
    const row = rows[index];

    const parsed = transactionSchema.safeParse({
      external_id: row[0],
      posted_date: row[1],
      amount: row[2],
      narration: row[3],
    });

    if (row.length !== 4 || !parsed.success) {
      return {
        ...empty,
        error: `Invalid transaction at data row ${index + 1}.`,
      };
    }

    transactions.push(parsed.data);
  }

  // Normalize money without floating-point arithmetic.
  function canonicalAmount(value: string) {
    const negative = value.startsWith("-");
    const unsigned = negative ? value.slice(1) : value;
    const [whole, fraction = ""] = unsigned.split(".");

    return (
      (negative ? "-" : "") +
      BigInt(whole).toString() +
      "." +
      fraction.padEnd(2, "0")
    );
  }

  const seen = new Map<string, string>();

  for (const transaction of transactions) {
    const signature = JSON.stringify([
      transaction.posted_date,
      canonicalAmount(transaction.amount),
      transaction.narration,
    ]);

    const previous = seen.get(transaction.external_id);

    if (previous !== undefined && previous !== signature) {
      return {
        ...empty,
        error:
          "Conflicting transaction identifiers in the CSV.",
      };
    }

    seen.set(transaction.external_id, signature);
  }

  const client = await getPool().connect();

  try {
    await client.query("BEGIN");

    // Serialize imports for this account.
    const account = await client.query(`
      SELECT id
      FROM bank_accounts
      WHERE id = $1
        AND workspace_id = $2
      FOR UPDATE
    `, [
      accountId.data,
      user.workspace_id,
    ]);

    if (!account.rowCount) {
      await client.query("ROLLBACK");

      return {
        ...empty,
        error: "Bank account not found or access denied.",
      };
    }

    // Reject conflicting existing transaction references.
    const conflicts = await client.query(`
      SELECT t.external_id

      FROM bank_transactions t

      JOIN jsonb_to_recordset($3::jsonb)
        AS r(
          external_id text,
          posted_date date,
          amount numeric,
          narration text
        )
        ON r.external_id = t.external_id

      WHERE t.account_id = $1
        AND t.workspace_id = $2
        AND (
          t.posted_date IS DISTINCT FROM r.posted_date
          OR t.amount IS DISTINCT FROM r.amount
          OR t.narration IS DISTINCT FROM r.narration
        )

      LIMIT 1
    `, [
      accountId.data,
      user.workspace_id,
      JSON.stringify(transactions),
    ]);

    if (conflicts.rowCount) {
      await client.query("ROLLBACK");

      return {
        ...empty,
        error:
          "An existing transaction reference contains different details. No records imported.",
      };
    }

    const result = await client.query(`
      INSERT INTO bank_transactions (
        workspace_id,
        account_id,
        external_id,
        posted_date,
        amount,
        narration
      )

      SELECT
        $1,
        $2,
        r.external_id,
        r.posted_date,
        r.amount,
        r.narration

      FROM jsonb_to_recordset($3::jsonb)
        AS r(
          external_id text,
          posted_date date,
          amount numeric,
          narration text
        )

      ON CONFLICT (account_id, external_id)
      DO NOTHING

      RETURNING id
    `, [
      user.workspace_id,
      accountId.data,
      JSON.stringify(transactions),
    ]);

    await client.query("COMMIT");

    const imported = result.rowCount ?? 0;

    revalidatePath("/dashboard/banking");

    return {
      ...empty,
      message: "Bank statement imported successfully.",
      imported,
      duplicates: transactions.length - imported,
    };

  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});

    console.error("Bank statement import failed:", error);

    return {
      ...empty,
      error: "Import failed. Check the statement and try again.",
    };
  } finally {
    client.release();
  }
}
