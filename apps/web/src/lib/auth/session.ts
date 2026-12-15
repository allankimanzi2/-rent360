import "server-only";

import {
  randomBytes,
  createHash,
} from "node:crypto";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getPool } from "@/lib/db";

const COOKIE_NAME = "rent360_session";

const SESSION_DURATION =
  60 * 60 * 8;

function hashToken(token: string) {
  return createHash("sha256")
    .update(token)
    .digest("hex");
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: "super_admin" | "owner" | "agent";
  workspace_id: string | null;
  workspace_name: string | null;
}

export async function createSession(
  userId: string,
  verifiedPasswordHash: string
): Promise<boolean> {
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);

  const expiresAt = new Date(
    Date.now() + SESSION_DURATION * 1000
  );

  const cookieStore = await cookies();
  const previous = cookieStore.get(COOKIE_NAME)?.value;

  const client = await getPool().connect();

  try {
    await client.query("BEGIN");

    const account = await client.query(`
      SELECT id
      FROM app_users
      WHERE id = $1
        AND password_hash = $2
        AND active = true
        AND role IN ('owner', 'agent')
        AND (
          locked_until IS NULL
          OR locked_until <= NOW()
        )
        AND EXISTS (
          SELECT 1
          FROM workspaces w
          WHERE w.id = app_users.workspace_id
            AND w.active = true
        )
      FOR UPDATE
    `, [userId, verifiedPasswordHash]);

    if (!account.rowCount) {
      await client.query("ROLLBACK");
      return false;
    }

    if (previous) {
      await client.query(`
        DELETE FROM app_sessions
        WHERE token_hash = $1
      `, [hashToken(previous)]);
    }

    await client.query(`
      INSERT INTO app_sessions (
        token_hash,
        user_id,
        expires_at
      )
      VALUES ($1, $2, $3)
    `, [tokenHash, userId, expiresAt]);

    await client.query(`
      UPDATE app_users
      SET failed_attempts = 0,
          locked_until = NULL,
          updated_at = NOW()
      WHERE id = $1
    `, [userId]);

    await client.query("COMMIT");

  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });

  return true;
}

export const getSessionUser = cache(
  async (): Promise<SessionUser | null> => {
    const cookieStore = await cookies();

    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token || !/^[a-f0-9]{64}$/.test(token)) {
      return null;
    }

    const result = await getPool().query<SessionUser>(`
      SELECT
        u.id::text AS id,
        u.name,
        u.email,
        u.role,
        u.workspace_id::text AS workspace_id,
        w.name AS workspace_name
      FROM app_sessions s
      JOIN app_users u
        ON u.id = s.user_id
      LEFT JOIN workspaces w
        ON w.id = u.workspace_id
      WHERE s.token_hash = $1
        AND s.expires_at > NOW()
        AND u.active = true
        AND (
          u.role = 'super_admin'
          OR w.active = true
        )
      LIMIT 1
    `, [hashToken(token)]);

    return result.rows[0] ?? null;
  }
);

export async function requireOwner() {
  const user = await getSessionUser();

  if (
    !user ||
    user.role !== "owner" ||
    !user.workspace_id
  ) {
    redirect("/login");
  }

  return {
    ...user,
    workspace_id: user.workspace_id,
  };
}

export async function destroySession() {
  const cookieStore = await cookies();

  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (token) {
    await getPool().query(
      "DELETE FROM app_sessions WHERE token_hash = $1",
      [hashToken(token)]
    );
  }

  cookieStore.delete(COOKIE_NAME);
}
