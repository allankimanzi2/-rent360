"use client";

import { useActionState, useState } from "react";
import Link from "next/link";

import {
  ShieldCheck,
  KeyRound,
  Monitor,
  History,
  Eye,
  EyeOff,
  ArrowLeft,
} from "lucide-react";

import {
  changePassword,
  revokeAllSessions,
} from "@/app/actions/security";

import type {
  SecurityEvent,
} from "@/lib/services/security";

const field =
  "w-full rounded-xl border border-black/10 bg-[#fafaf7] px-4 py-4 text-sm";

const eventLabels: Record<string, string> = {
  password_changed: "Password changed",
  password_change_failed: "Failed password verification",
  sessions_revoked: "Account sessions revoked",
};

export default function SecurityWorkspace({
  activeSessions,
  events,
}: {
  activeSessions: number;
  events: SecurityEvent[];
}) {
  const [state, action, pending] = useActionState(
    changePassword,
    { error: null }
  );

  const [visible, setVisible] = useState(false);

  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");

  const [confirmed, setConfirmed] = useState(false);

  return (
    <div className="space-y-8">

      <Link
        href="/dashboard/settings"
        className="inline-flex items-center gap-2 text-sm text-[#36513e]"
      >
        <ArrowLeft size={16} />
        Back to settings
      </Link>

      <section className="rounded-3xl bg-[#101c18] p-8 text-white">

        <ShieldCheck
          size={40}
          strokeWidth={1.4}
          className="text-[#c9edb4]"
        />

        <h2 className="mt-5 font-serif text-4xl">
          Your business. Protected.
        </h2>

        <p className="mt-3 text-sm text-white/60">
          Manage credentials and account access.
        </p>

        <div className="mt-8 grid gap-6 sm:grid-cols-3">

          {[
            ["Active sessions", activeSessions],
            ["Session duration", "8 hours"],
            ["Password hashing", "Scrypt"],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="text-xs text-white/50">
                {label}
              </p>

              <p className="mt-2 text-2xl text-[#c9edb4]">
                {value}
              </p>
            </div>
          ))}

        </div>

      </section>

      <section className="grid items-start gap-6 xl:grid-cols-[1fr_320px]">

        <form
          action={action}
          className="space-y-6 rounded-3xl bg-white p-7"
        >

          <KeyRound size={30} className="text-[#587866]" />

          <h2 className="font-serif text-3xl">
            Change your password.
          </h2>

          {state.error && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
            >
              {state.error}
            </p>
          )}

          <label className="block text-sm">
            Current password

            <input
              name="current_password"
              type="password"
              autoComplete="current-password"
              required
              maxLength={256}
              className={`${field} mt-2`}
            />
          </label>

          <div>

            <label
              htmlFor="new_password"
              className="block text-sm"
            >
              New password
            </label>

            <div className="relative mt-2">

              <input
                id="new_password"
                name="new_password"
                type={visible ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                minLength={15}
                maxLength={128}
                required
                className={`${field} pr-12`}
              />

              <button
                type="button"
                onClick={() => setVisible(!visible)}
                aria-label={
                  visible
                    ? "Hide password"
                    : "Show password"
                }
                className="absolute right-4 top-4 text-gray-500"
              >
                {visible
                  ? <EyeOff size={19} />
                  : <Eye size={19} />}
              </button>

            </div>

            <div className="mt-3 flex gap-1">

              {[5, 10, 15, 20].map(length => (
                <div
                  key={length}
                  className={`h-1 flex-1 rounded-full ${
                    password.length >= length
                      ? password.length >= 15
                        ? "bg-[#587866]"
                        : "bg-amber-500"
                      : "bg-gray-200"
                  }`}
                />
              ))}

            </div>

            <p className="mt-3 text-xs text-gray-500">
              Minimum 15 characters. Use a unique password
              or a long passphrase.
            </p>

          </div>

          <label className="block text-sm">
            Confirm new password

            <input
              name="confirm_password"
              type="password"
              autoComplete="new-password"
              value={confirmation}
              onChange={e =>
                setConfirmation(e.target.value)
              }
              required
              minLength={15}
              maxLength={128}
              className={`${field} mt-2`}
            />
          </label>

          {confirmation && password !== confirmation && (
            <p className="text-xs text-red-700">
              Passwords do not match.
            </p>
          )}

          <div className="rounded-xl bg-[#e5eddf] p-4 text-xs leading-relaxed text-[#36513e]">
            Updating your password will revoke your existing
            login sessions and return you to the login page.
          </div>

          <button
            type="submit"
            disabled={
              pending ||
              password.length < 15 ||
              password !== confirmation
            }
            className="rounded-full bg-[#101c18] px-6 py-4 text-sm font-semibold text-[#c9edb4] disabled:opacity-40"
          >
            {pending
              ? "Updating password..."
              : "Update password securely"}
          </button>

        </form>

        <aside className="rounded-3xl bg-white p-7">

          <Monitor size={30} className="text-[#587866]" />

          <h2 className="mt-4 font-serif text-3xl">
            Manage sessions.
          </h2>

          <p className="mt-3 text-sm text-gray-500">
            Revoke your existing login sessions,
            including this device.
          </p>

          <form
            action={revokeAllSessions}
            className="mt-6 space-y-5"
          >

            <label className="flex items-start gap-3 text-xs leading-relaxed">

              <input
                type="checkbox"
                required
                checked={confirmed}
                onChange={e =>
                  setConfirmed(e.target.checked)
                }
              />

              I understand that I will need to log in again.

            </label>

            <button
              type="submit"
              disabled={!confirmed}
              className="w-full rounded-full border border-red-200 px-5 py-3 text-sm font-medium text-red-700 disabled:opacity-40"
            >
              Sign out all devices
            </button>

          </form>

        </aside>

      </section>

      <section className="rounded-3xl bg-white p-7">

        <History size={28} className="text-[#587866]" />

        <h2 className="mt-4 font-serif text-3xl">
          Security activity
        </h2>

        <div className="mt-6 divide-y divide-gray-100">

          {events.map(event => (
            <div
              key={event.id}
              className="flex flex-wrap items-center justify-between gap-3 py-4"
            >
              <p className="text-sm font-medium">
                {eventLabels[event.event_type] ??
                  "Security event"}
              </p>

              <p className="text-xs text-gray-500">
                {event.created_at} EAT
              </p>
            </div>
          ))}

          {events.length === 0 && (
            <p className="py-4 text-sm text-gray-500">
              No security events recorded yet.
            </p>
          )}

        </div>

      </section>

    </div>
  );
}
