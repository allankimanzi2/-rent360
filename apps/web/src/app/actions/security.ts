"use server";

import { z } from "zod";
import { redirect } from "next/navigation";

import { getPool } from "@/lib/db";

import {
  requireOwner,
  destroySession,
} from "@/lib/auth/session";

import {
  hashPassword,
  verifyPassword,
} from "@/lib/auth/password";

export interface SecurityState {
  error: string | null;
}

const passwordSchema = z.object({
  current_password: z.string().min(1).max(256),

  new_password: z.string()
    .min(15)
    .max(128),

  confirm_password: z.string()
    .min(15)
    .max(128),
}).refine(
  data => data.new_password === data.confirm_password,
  {
    message: "New passwords do not match.",
  }
).refine(
  data => data.current_password !== data.new_password,
  {
    message: "Choose a different password.",
  }
);

export async function changePassword(
  previous: SecurityState,
  formData: FormData
): Promise<SecurityState> {
  void previous;

  const user = await requireOwner();

  const parsed = passwordSchema.safeParse({
    current_password: formData.get("current_password"),
    new_password: formData.get("new_password"),
    confirm_password: formData.get("confirm_password"),
  });

  if (!parsed.success) {
    return {
      error:
        "Use a different password of at least 15 characters and confirm it correctly.",
    };
  }

  const data = parsed.data;
  const client = await getPool().connect();

  try {
    await client.query("BEGIN");

    const result = await client.query<{
      password_hash: string;
      locked: boolean;
    }>(`
      SELECT
        password_hash,
        COALESCE(
          locked_until > NOW(),
          false
        ) AS locked
      FROM app_users
      WHERE id = $1
        AND workspace_id = $2
        AND active = true
        AND role = 'owner'
      FOR UPDATE
    `, [user.id, user.workspace_id]);

    const account = result.rows[0];

    if (!account || account.locked) {
      await client.query("ROLLBACK");

      return {
        error: "Account unavailable. Please try again later.",
      };
    }

    const valid = await verifyPassword(
      data.current_password,
      account.password_hash
    );

    if (!valid) {
      await client.query(`
        UPDATE app_users
        SET
          failed_attempts = CASE
            WHEN locked_until <= NOW() THEN 1
            ELSE failed_attempts + 1
          END,
          locked_until = CASE
            WHEN locked_until <= NOW() THEN NULL
            WHEN failed_attempts + 1 >= 5
            THEN NOW() + INTERVAL '15 minutes'
            ELSE locked_until
          END
        WHERE id = $1
      `, [user.id]);

      await client.query(`
        INSERT INTO security_events (
          workspace_id,
          user_id,
          event_type
        )
        VALUES ($1, $2, 'password_change_failed')
      `, [user.workspace_id, user.id]);

      await client.query("COMMIT");

      return {
        error: "Current password verification failed.",
      };
    }

    const passwordHash = await hashPassword(
      data.new_password
    );

    await client.query(`
      UPDATE app_users
      SET
        password_hash = $3,
        failed_attempts = 0,
        locked_until = NULL,
        updated_at = NOW()
      WHERE id = $1
        AND workspace_id = $2
    `, [
      user.id,
      user.workspace_id,
      passwordHash,
    ]);

    await client.query(`
      DELETE FROM app_sessions
      WHERE user_id = $1
    `, [user.id]);

    await client.query(`
      INSERT INTO security_events (
        workspace_id,
        user_id,
        event_type
      )
      VALUES ($1, $2, 'password_changed')
    `, [user.workspace_id, user.id]);

    await client.query("COMMIT");

  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});

    console.error("Password change failed.");

    return {
      error: "Unable to update your password.",
    };
  } finally {
    client.release();
  }

  await destroySession();

  redirect("/login");
}

export async function revokeAllSessions() {
  const user = await requireOwner();

  const client = await getPool().connect();

  try {
    await client.query("BEGIN");

    await client.query(`
      SELECT id
      FROM app_users
      WHERE id = $1
        AND workspace_id = $2
      FOR UPDATE
    `, [user.id, user.workspace_id]);

    await client.query(`
      DELETE FROM app_sessions
      WHERE user_id = $1
    `, [user.id]);

    await client.query(`
      INSERT INTO security_events (
        workspace_id,
        user_id,
        event_type
      )
      VALUES ($1, $2, 'sessions_revoked')
    `, [user.workspace_id, user.id]);

    await client.query("COMMIT");

  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }

  await destroySession();

  redirect("/login");
}
