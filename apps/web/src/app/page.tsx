"use client";

import { useEffect, useState, useRef } from "react";
import CinematicExperience from "@/components/marketing/CinematicExperience";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import ScrollProgress from "@/components/animations/ScrollProgress";
import {
  ArrowUpRight,
  ArrowDown,
  Building2,
  Menu,
  X,
  Wallet,
  ChartNoAxesCombined,
  House,
  LayoutDashboard,
  ShieldCheck,
} from "lucide-react";

import CursorTrail from "@/components/animations/CursorTrail";
import MagneticLink from "@/components/animations/MagneticLink";
import Architecture from "@/components/marketing/Architecture";

const features = [
  {
    number: "01",
    icon: House,
    title: "Manage every space.",
    description:
      "Bring properties, rental units, tenants and agents together in one connected management workspace.",
  },
  {
    number: "02",
    icon: Wallet,
    title: "Understand every payment.",
    description:
      "A unified foundation for rental invoices, bank deposits, expenses and future payment reconciliation.",
  },
  {
    number: "03",
    icon: ChartNoAxesCombined,
    title: "Unlock every possibility.",
    description:
      "See your portfolio through meaningful statistics and make better-informed property decisions.",
  },
];

const perspectives = [
  {
    label: "Property",
    title: "Every space has a story.",
    description:
      "Organise entire developments and individually owned rental units in a single portfolio.",
    metric: "30",
    detail: "Rental units in our sample portfolio",
    icon: Building2,
  },
  {
    label: "Finance",
    title: "Clarity beyond the numbers.",
    description:
      "Understand potential rental income and build towards transparent financial reconciliation.",
    metric: "590k",
    detail: "KES monthly rental potential in sample data",
    icon: Wallet,
  },
  {
    label: "Intelligence",
    title: "See the bigger picture.",
    description:
      "Bring property performance and management information into one intelligent workspace.",
    metric: "06",
    detail: "Developments in our sample portfolio",
    icon: LayoutDashboard,
  },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [effects, setEffects] = useState(true);

  const reduceMotion = useReducedMotion();
  const menuButton = useRef<HTMLButtonElement>(null);
  const perspective = perspectives[active];
  const PerspectiveIcon = perspective.icon;

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };

    if (menuOpen) {
      window.addEventListener("keydown", close);
    }

    return () =>
      window.removeEventListener("keydown", close);
  }, [menuOpen]);

  const reveal = {
    initial: reduceMotion ? false : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: reduceMotion ? 0 : 0.65 },
  };

  return (
    <main className="min-h-screen bg-background">
      <ScrollProgress />

      {effects && !reduceMotion && <CursorTrail />}

      <nav
        aria-label="Main navigation"
        className="relative z-40 mx-auto flex max-w-[1600px] items-center justify-between border-b border-white/10 px-6 py-5 md:px-12"
      >
        <Link href="/" className="flex items-center gap-3">
          <Building2 size={27} className="text-accent" />
          <span className="text-2xl font-bold tracking-tighter">
            rent360.
          </span>
        </Link>

        <div className="hidden items-center gap-9 text-sm text-white/70 md:flex">
          <a href="#platform" className="hover:text-accent">
            Platform
          </a>
          <a href="#experience" className="hover:text-accent">
            Experience
          </a>
          <a href="#cinematic" className="hover:text-accent">
  Architecture
</a>
          <a href="#portfolio" className="hover:text-accent">
            Portfolio
          </a>
        </div>

        <Link
          href="/dashboard"
          className="hidden items-center gap-3 rounded-full border border-white/20 px-5 py-3 text-sm transition-colors hover:border-accent hover:text-accent md:flex"
        >
          Open dashboard
          <ArrowUpRight size={16} />
        </Link>

        <button
          ref={menuButton}
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        {menuOpen && (
          <div
            id="mobile-navigation"
            className="absolute left-0 top-full flex w-full flex-col gap-6 border-b border-white/10 bg-[#192a23] p-8 md:hidden"
          >
            <a href="#platform" onClick={() => setMenuOpen(false)}>
              Platform
            </a>
            <a href="#experience" onClick={() => setMenuOpen(false)}>
              Experience
            </a>
            <a href="#cinematic" onClick={() => setMenuOpen(false)}
          >
            Architecture
            </a>
            <a href="#portfolio" onClick={() => setMenuOpen(false)}>
              Portfolio
            </a>
            <Link href="/dashboard">
              Open dashboard
            </Link>
          </div>
        )}
      </nav>

      <section className="relative mx-auto grid max-w-[1600px] items-center gap-8 px-6 py-10 md:min-h-[calc(100svh_-_89px)] md:grid-cols-2 md:px-12 md:py-5">

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.8 }}
        >
          <div className="mb-6 flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-accent" />
            <span className="text-[10px] tracking-[0.25em] text-accent">
              PROPERTY OWNERSHIP, REIMAGINED
            </span>
          </div>

          <h1 className="font-serif text-[clamp(3.6rem,6.5vw,7.5rem)] leading-[0.94] tracking-tight">
            Every property.
            <span className="mt-2 block italic text-accent">
              Every possibility.
            </span>
          </h1>

          <p className="mt-6 max-w-md text-sm leading-relaxed text-white/70 md:text-base">
            An intelligent approach to managing spaces,
            understanding finances and growing your
            property portfolio. Beautifully connected.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <MagneticLink
              href="/dashboard"
              className="inline-flex items-center gap-5 rounded-full bg-accent px-6 py-4 text-sm font-semibold text-background"
            >
              Explore your workspace
              <ArrowUpRight size={19} />
            </MagneticLink>

            <a
              href="#platform"
              className="flex items-center gap-2 text-sm text-white/70 hover:text-accent"
            >
              Discover more
              <ArrowDown size={16} />
            </a>
          </div>

          <div className="mt-8 flex items-center gap-3 text-xs text-white/50">
            <ShieldCheck size={16} className="text-accent" />
            Development preview · Fictional portfolio
          </div>
        </motion.div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduceMotion ? 0 : 0.9 }}
          className="relative"
        >
          <Architecture />
        </motion.div>

      </section>

      <section
        id="portfolio"
        className="border-y border-white/10 bg-[#192a23] px-6 py-9 md:px-12"
      >
        <div className="mx-auto max-w-[1400px]">
          <p className="mb-6 text-[10px] uppercase tracking-[0.25em] text-accent">
            Demonstration portfolio
          </p>

          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {[
              ["06", "Property developments"],
              ["30", "Rental units"],
              ["590k", "KES monthly potential"],
              ["7.08M", "KES annual potential"],
            ].map(([value, label]) => (
              <div
                key={label}
                className="border-l border-white/15 pl-5"
              >
                <p className="font-serif text-4xl text-accent md:text-5xl">
                  {value}
                </p>
                <p className="mt-2 text-xs text-white/60">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="platform"
        className="bg-[#f5f3ec] px-6 py-20 text-[#101c18] md:px-12 md:py-28"
      >
        <div className="mx-auto max-w-[1400px]">
          <motion.div {...reveal}>
            <p className="text-xs font-semibold tracking-[0.25em]">
              01 — THE PLATFORM
            </p>

            <h2 className="mt-7 max-w-5xl font-serif text-[clamp(3.4rem,7vw,7rem)] leading-none">
              Clarity in every space.
            </h2>
          </motion.div>

          <div className="mt-14 grid gap-8 md:grid-cols-3">
          {features.map((feature) => {
  const Icon = feature.icon;

  return (
    <motion.article
      key={feature.number}
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: reduceMotion ? 0 : 0.65 }}
      className="group border-t border-black/20 pt-7"
    >
      <div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-black/50">
            / {feature.number}
          </span>

          <div className="rounded-full bg-[#e3e9dd] p-3 transition-colors group-hover:bg-[#c9edb4]">
            <Icon size={22} />
          </div>
        </div>

        <h3 className="mt-8 font-serif text-4xl">
          {feature.title}
        </h3>

        <p className="mt-5 max-w-sm text-sm leading-relaxed text-black/65">
          {feature.description}
        </p>
      </div>
    </motion.article>
  );
})}
          </div>
        </div>
      </section>

      <section
        id="experience"
        className="mx-auto max-w-[1400px] px-6 py-20 md:px-12 md:py-28"
      >
        <motion.div {...reveal}>
          <p className="text-xs tracking-[0.25em] text-accent">
            02 — THE EXPERIENCE
          </p>

          <h2 className="mt-6 font-serif text-[clamp(3rem,6vw,6rem)] leading-none">
            More than property.
            <span className="block italic text-accent">
              A new perspective.
            </span>
          </h2>
        </motion.div>

        <div className="mt-12 grid gap-8 md:grid-cols-[1fr_1.25fr]">
          <div className="flex flex-col justify-center">
            {perspectives.map((item, index) => (
              <button
                key={item.label}
                type="button"
                aria-pressed={active === index}
                onClick={() => setActive(index)}
                className={`flex items-center justify-between border-b border-white/15 py-6 text-left font-serif text-4xl transition-colors ${
                  active === index
                    ? "text-accent"
                    : "text-white/55 hover:text-white"
                }`}
              >
                {item.label}
                <ArrowUpRight size={22} />
              </button>
            ))}
          </div>

          <div className="relative min-h-[320px] overflow-hidden rounded-[2rem] border border-white/10 bg-[#192a23] p-8 md:p-12">
            <motion.div
              key={active}
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.4 }}
            >
              <PerspectiveIcon
                size={48}
                strokeWidth={1}
                className="text-accent"
              />

              <p className="mt-5 font-serif text-7xl text-accent md:text-8xl">
                {perspective.metric}
              </p>

              <p className="mt-2 text-xs text-white/60">
                {perspective.detail}
              </p>

              <h3 className="mt-7 font-serif text-3xl">
                {perspective.title}
              </h3>

              <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/70">
                {perspective.description}
              </p>
            </motion.div>
          </div>
        </div>
      </section>
      <CinematicExperience />
      <section className="bg-[#c9edb4] px-6 py-20 text-[#101c18] md:px-12">
        <motion.div
          {...reveal}
          className="mx-auto flex max-w-[1400px] flex-col items-start justify-between gap-8 lg:flex-row lg:items-end"
        >
          <div>
            <p className="text-xs tracking-[0.25em]">
              04 — YOUR NEXT MOVE
            </p>

            <h2 className="mt-6 font-serif text-[clamp(3.5rem,7vw,7rem)] leading-none">
              Own the bigger
              <span className="block italic">picture.</span>
            </h2>
          </div>

          <MagneticLink
            href="/dashboard"
            className="inline-flex items-center gap-8 rounded-full bg-[#101c18] px-7 py-5 text-sm font-semibold text-accent"
          >
            Enter your workspace
            <ArrowUpRight size={20} />
          </MagneticLink>
        </motion.div>
      </section>

      <footer className="mx-auto max-w-[1600px] px-6 py-12 md:px-12">
        <div className="flex flex-wrap items-start justify-between gap-8">
          <div>
            <Link
              href="/"
              className="text-3xl font-bold tracking-tighter"
            >
              rent360.
            </Link>
            <p className="mt-3 max-w-xs text-sm text-white/60">
              Property ownership, beautifully simplified.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-white/70">
            <a href="#platform">Platform</a>
            <a href="#experience">Experience</a>
            <Link href="/dashboard">Dashboard</Link>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-5 border-t border-white/10 pt-6 text-xs text-white/50">
          <span>© 2026 Rent360</span>
          <span>Designed for better property ownership.</span>

          <button
            type="button"
            aria-pressed={effects}
            onClick={() => setEffects(!effects)}
            className="rounded-full border border-white/15 px-4 py-2 hover:text-accent"
          >
            Cursor effects: {effects ? "On" : "Off"}
          </button>
        </div>
      </footer>

    </main>
  );
}
