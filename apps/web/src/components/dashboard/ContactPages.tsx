import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import ContactDirectory from "./ContactDirectory";
import ContactForm from "./ContactForm";

import { requireOwner } from "@/lib/auth/session";

import {
  getContacts,
  getContact,
} from "@/lib/services/contacts";

import type {
  ContactKind,
} from "@/lib/services/contacts";

export async function ContactListPage({
  kind,
}: {
  kind: ContactKind;
}) {
  const contacts = await getContacts(kind);

  return (
    <main>
      <div className="mb-8">

        <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
          People management / {kind}
        </p>

        <h1 className="mt-4 font-serif text-5xl md:text-6xl">
          {kind === "agents"
            ? "People behind the properties."
            : "More than a tenancy."}
        </h1>

        <p className="mt-3 text-sm text-gray-600">
          {kind === "agents"
            ? "Manage the people responsible for your property portfolio."
            : "Build meaningful connections with the people occupying your spaces."}
        </p>

      </div>

      <ContactDirectory
        kind={kind}
        contacts={contacts}
      />

    </main>
  );
}

export async function ContactEditorPage({
  kind,
  id,
}: {
  kind: ContactKind;
  id?: string;
}) {
  await requireOwner();

  const contact = id
    ? await getContact(kind, id)
    : undefined;

  if (id && !contact) notFound();

  const label = kind === "agents"
    ? "agent"
    : "tenant";

  return (
    <main className="space-y-7">

      <Link
        href={`/dashboard/${kind}`}
        className="inline-flex items-center gap-2 text-sm text-gray-600"
      >
        <ArrowLeft size={17} />
        Back to {kind}
      </Link>

      <div>

        <p className="text-xs uppercase tracking-widest text-gray-500">
          People management / {label}
        </p>

        <h1 className="mt-4 font-serif text-5xl md:text-6xl">
          {contact
            ? `Edit ${label}.`
            : `Register ${label}.`}
        </h1>

        <p className="mt-3 text-sm text-gray-600">
          {contact
            ? `Update ${contact.name}.`
            : `Add a new ${label} to your workspace.`}
        </p>

      </div>

      <ContactForm
        kind={kind}
        contact={contact ?? undefined}
      />

    </main>
  );
}
