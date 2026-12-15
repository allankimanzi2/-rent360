"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { getPool } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";

import {
  createSession,
  destroySession,
} from "@/lib/auth/session";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(256),
});

interface AuthUser {
  id: string;
  password_hash: string;
  role: string;
  active: boolean;
  locked: boolean;
}

export interface LoginState {
  error: string | null;
}

export async function login(
  previousState: LoginState,
  formData: FormData
): Promise<LoginState> {
  void previousState;

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: "Please enter a valid email and password.",
    };
  }

  const { email, password } = parsed.data;

  const genericError = {
    error:
      "Unable to sign in. Check your credentials or try again later.",
  };

  const result = await getPool().query<AuthUser>(`
    SELECT
      id::text AS id,
      password_hash,
      role,
      active,
      COALESCE(
        locked_until > NOW(),
        false
      ) AS locked
    FROM app_users
    WHERE email = $1
    LIMIT 1
  `, [email]);

  const user = result.rows[0];

  if (!user || !user.active || user.locked) {
    return genericError;
  }

  const valid = await verifyPassword(
    password,
    user.password_hash
  );

  if (!valid) {
    await getPool().query(`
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
        AND password_hash = $2
        AND (
          locked_until IS NULL
          OR locked_until <= NOW()
        )
    `, [user.id, user.password_hash]);

    return genericError;
  }

  if (user.role !== "owner" && user.role !== "agent") {
    return genericError;
  }

  const created = await createSession(
    user.id,
    user.password_hash
  );

  if (!created) {
    return genericError;
  }

  redirect(user.role === "agent" ? "/agent" : "/dashboard");
}

export async function logout() {
  await destroySession();

  redirect("/login");
}
