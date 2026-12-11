import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  Building2,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Sign in | Rent360",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return (
    <main className="grid min-h-screen bg-[#101c18] text-[#f5f3ec] lg:grid-cols-2">

      <section className="flex min-h-screen flex-col justify-between px-7 py-6 md:px-12">

        <Link
          href="/"
          className="flex w-fit items-center gap-3"
        >
          <Building2
            size={28}
            className="text-[#c9edb4]"
          />

          <span className="text-2xl font-bold tracking-tighter">
            rent360.
          </span>
        </Link>

        <div className="mx-auto w-full max-w-md py-6">

          <p className="text-[10px] tracking-[0.3em] text-[#c9edb4]">
            PRIVATE WORKSPACE
          </p>

          <h1 className="mt-4 font-serif text-5xl leading-none md:text-6xl">
            Welcome
            <span className="block italic text-[#c9edb4]">
              back.
            </span>
          </h1>

          <p className="mt-5 text-sm leading-relaxed text-white/60">
            Your properties. Your people. Your possibilities.
            Sign in to access your Rent360 workspace.
          </p>

          <LoginForm />

          <div className="mt-8 flex items-center gap-3 text-xs text-white/50">
            <ShieldCheck
              size={17}
              className="text-[#c9edb4]"
            />
            Private workspace · Local development
          </div>

        </div>

        <div className="flex flex-wrap items-center justify-between gap-5 border-t border-white/10 pt-6">

          <Link
            href="/"
            className="flex items-center gap-2 text-xs text-white/60 hover:text-[#c9edb4]"
          >
            <ArrowLeft size={15} />
            Return to website
          </Link>

          <span className="text-xs text-white/35">
            © 2026 Rent360
          </span>

        </div>
      </section>

      <section className="relative isolate hidden overflow-hidden lg:block">

        <Image
          src="/images/architecture/exterior.webp"
          alt="Contemporary residential architecture"
          fill
          sizes="50vw"
          className="object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#101c18]/95 via-[#101c18]/20 to-[#101c18]/10" />

        <div className="absolute bottom-0 left-0 right-0 p-12">

          <p className="text-xs tracking-[0.3em] text-[#c9edb4]">
            LIVING ARCHITECTURE / RENT360
          </p>

          <h2 className="mt-6 font-serif text-6xl leading-none text-white">
            Own the bigger
            <span className="block italic text-[#c9edb4]">
              picture.
            </span>
          </h2>

          <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/70">
            A more intelligent approach to property ownership.
          </p>

          <p className="mt-5 text-xs text-white/50">
            Illustrative architectural imagery
          </p>

        </div>

      </section>

    </main>
  );
}
