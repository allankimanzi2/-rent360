"use client";

import { useActionState, useState } from "react";

import {
  Eye,
  EyeOff,
  ArrowUpRight,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { login } from "@/app/actions/auth";

export default function LoginForm() {
  const [visible, setVisible] = useState(false);

  const [state, action, pending] = useActionState(
    login,
    { error: null }
  );

  return (
    <form action={action} className="mt-6 space-y-4">

      {state.error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-200"
        >
          <AlertCircle size={18} />
          <span>{state.error}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="email"
          className="mb-3 block text-xs font-medium text-white/75"
        >
          Email address
        </label>

        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          placeholder="you@example.com"
          required
          maxLength={254}
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-4 text-sm text-white placeholder:text-white/35 focus:border-[#c9edb4]"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-3 block text-xs font-medium text-white/75"
        >
          Password
        </label>

        <div className="relative">
          <input
            id="password"
            name="password"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            required
            maxLength={256}
            className="w-full rounded-xl border border-white/15 bg-white/5 py-4 pl-4 pr-12 text-sm text-white placeholder:text-white/35 focus:border-[#c9edb4]"
          />

          <button
            type="button"
            aria-label={
              visible ? "Hide password" : "Show password"
            }
            onClick={() => setVisible(!visible)}
            className="absolute right-4 top-4 text-white/50 hover:text-white"
          >
            {visible
              ? <EyeOff size={18} />
              : <Eye size={18} />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="flex w-full items-center justify-between rounded-full bg-[#c9edb4] px-6 py-4 text-sm font-semibold text-[#101c18] transition-colors hover:bg-[#dcf4ce] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending
          ? "Preparing your workspace..."
          : "Enter your workspace"}

        {pending
          ? <LoaderCircle size={19} className="animate-spin" />
          : <ArrowUpRight size={19} />}
      </button>

    </form>
  );
}
