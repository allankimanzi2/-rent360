"use client";

import { useActionState, useState } from "react";
import Link from "next/link";

import {
  AlertCircle,
  ArrowUpRight,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import { saveContact } from "@/app/actions/contacts";

import type {
  Contact,
  ContactKind,
} from "@/lib/services/contacts";

export default function ContactForm({
  kind,
  contact,
}: {
  kind: ContactKind;
  contact?: Contact;
}) {
  const label = kind === "agents" ? "agent" : "tenant";

  const action = saveContact.bind(
    null,
    kind,
    contact?.id ?? null
  );

  const [state, formAction, pending] = useActionState(
    action,
    { error: null }
  );

  const [name, setName] = useState(contact?.name ?? "");
  const [email, setEmail] = useState(contact?.email ?? "");
  const [phone, setPhone] = useState(contact?.phone ?? "");

  const fieldClass =
    "w-full rounded-xl border border-black/10 bg-[#fafaf7] px-4 py-4 text-sm text-[#101c18] focus:border-[#587866]";

  return (
    <form
      action={formAction}
      className="max-w-3xl space-y-6 rounded-3xl bg-white p-6 md:p-9"
    >
      <div className="border-b border-black/10 pb-6">
        <p className="text-xs uppercase tracking-widest text-gray-500">
          People management
        </p>

        <h2 className="mt-3 font-serif text-3xl capitalize">
          {label} information
        </h2>
      </div>

      {state.error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-800"
        >
          <AlertCircle size={18} />
          {state.error}
        </div>
      )}

      <div>
        <label
          htmlFor="name"
          className="mb-3 block text-sm font-medium"
        >
          Full name
        </label>

        <input
          id="name"
          name="name"
          value={name}
          onChange={event => setName(event.target.value)}
          required
          minLength={2}
          maxLength={150}
          placeholder={`Enter ${label} name`}
          className={fieldClass}
        />
      </div>

      <div>
        <label
          htmlFor="email"
          className="mb-3 block text-sm font-medium"
        >
          Email address (optional)
        </label>

        <input
          id="email"
          name="email"
          type="email"
          value={email}
          onChange={event => setEmail(event.target.value)}
          maxLength={254}
          placeholder="name@example.com"
          className={fieldClass}
        />
      </div>

      <div>
        <label
          htmlFor="phone"
          className="mb-3 block text-sm font-medium"
        >
          Phone number (optional)
        </label>

        <input
          id="phone"
          name="phone"
          type="tel"
          value={phone}
          onChange={event => setPhone(event.target.value)}
          maxLength={30}
          placeholder="+254 ..."
          className={fieldClass}
        />
      </div>

      <div className="flex items-start gap-3 rounded-xl bg-[#e5eddf] p-4 text-xs leading-relaxed text-[#36513e]">
        <ShieldCheck size={20} className="shrink-0" />

        <p>
          {kind === "agents"
            ? "Registering an agent creates a business contact. It does not grant login access."
            : "Registering a tenant creates a contact record. A separate lease agreement is required to assign a rental unit."}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-6">

        <Link
          href={`/dashboard/${kind}`}
          className="text-sm text-gray-600 hover:text-[#101c18]"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={pending}
          className="flex items-center gap-4 rounded-full bg-[#101c18] px-6 py-4 text-sm font-semibold text-[#c9edb4] disabled:opacity-50"
        >
          {pending
            ? "Saving..."
            : contact
              ? "Save changes"
              : `Register ${label}`}

          {pending
            ? <LoaderCircle size={18} className="animate-spin" />
            : <ArrowUpRight size={18} />}
        </button>

      </div>
    </form>
  );
}
