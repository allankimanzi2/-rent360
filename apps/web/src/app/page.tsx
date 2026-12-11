
"use client";

import { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Building2, Menu, X } from "lucide-react";
import CursorTrail from "@/components/animations/CursorTrail";

const ArchitecturalScene = dynamic(
  () => import("@/components/three/ArchitecturalScene"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center text-xs tracking-widest text-accent">
        ASSEMBLING ARCHITECTURE
      </div>
    ),
  }
);

const features = [
  {
    number: "01",
    title: "Manage every space.",
    description:
      "Properties, rental units, tenants and agents in one connected workspace.",
  },
  {
    number: "02",
    title: "Understand every payment.",
    description:
      "Designed to bring rental income, bank deposits and financial records together.",
  },
  {
    number: "03",
    title: "Unlock every possibility.",
    description:
      "Make informed property decisions through clear and meaningful financial insights.",
  },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [webgl, setWebgl] = useState(false);
  const reduceMotion = useReducedMotion();
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      setWebgl(Boolean(canvas.getContext("webgl2")));
    } catch {
      setWebgl(false);
    }
  }, []);

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };

    if (menuOpen) window.addEventListener("keydown", close);

    return () => window.removeEventListener("keydown", close);
  }, [menuOpen]);

  const animated = !reduceMotion && !paused;

  return (
    <main className="min-h-screen bg-background">
      {animated && <CursorTrail />}

      <nav
        aria-label="Main navigation"
        className="relative z-40 mx-auto flex max-w-[1600px]
        items-center justify-between border-b border-white/10
        px-6 py-7 md:px-16"
      >
        <a href="/" className="flex items-center gap-3">
          <Building2 size={28} className="text-accent" />
          <span className="text-2xl font-bold tracking-tighter">
            rent360.
          </span>
        </a>

        <div className="hidden items-center gap-10 text-sm text-white/70 md:flex">
          <a href="#platform" className="transition-colors hover:text-accent">
            Platform
          </a>

          <a href="#experience" className="transition-colors hover:text-accent">
            Experience
          </a>
        </div>

        <a
          href="#platform"
          className="hidden items-center gap-3 rounded-full
          border border-white/20 px-6 py-3 text-sm transition-colors
          hover:border-accent hover:text-accent md:flex"
        >
          Explore Rent360
          <ArrowUpRight size={16} />
        </a>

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
            className="absolute left-0 top-full flex w-full
            flex-col gap-6 border-b border-white/10
            bg-[#192a23] p-8 md:hidden"
          >
            <a href="#platform" onClick={() => setMenuOpen(false)}>
              Platform
            </a>
            <a href="#experience" onClick={() => setMenuOpen(false)}>
              Experience
            </a>
          </div>
        )}
      </nav>

      <section
        id="experience"
        className="relative mx-auto grid min-h-[85svh]
        max-w-[1600px] items-center px-6 py-16
        md:grid-cols-2 md:px-16"
      >
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 1 }}
          className="relative z-10"
        >
          <div className="mb-8 flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-accent" />
            <span className="text-[10px] tracking-[0.3em] text-accent">
              PROPERTY OWNERSHIP, REIMAGINED
            </span>
          </div>

          <h1 className="font-serif text-[clamp(4rem,7vw,8rem)] leading-[0.95] tracking-tight">
            Every property.
            <span className="mt-2 block italic text-accent">
              Every possibility.
            </span>
          </h1>

          <p className="mt-8 max-w-md text-base leading-relaxed text-white/60">
            A more intelligent way to manage spaces,
            understand finances and grow your property
            portfolio. Beautifully connected.
          </p>

          <motion.a
            href="#platform"
            whileHover={reduceMotion ? {} : { scale: 1.04 }}
            whileTap={reduceMotion ? {} : { scale: 0.97 }}
            className="mt-10 inline-flex items-center gap-8
            rounded-full bg-accent px-7 py-4
            text-sm font-semibold text-background"
          >
            Discover the platform
            <ArrowUpRight size={20} />
          </motion.a>
        </motion.div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduceMotion ? 0 : 1.5 }}
          className="relative h-[420px] md:h-[650px]"
        >
          <div
            className="pointer-events-none absolute inset-0
            rounded-full bg-[#36523a] opacity-20 blur-[100px]"
          />

          {webgl ? (
            <ArchitecturalScene animated={animated} />
          ) : (
            <div className="relative flex h-full flex-col items-center justify-center">
              <Building2 size={100} className="text-accent/50" />
              <p className="mt-6 text-sm text-white/60">
                Architectural experience
              </p>
            </div>
          )}

          {webgl && !reduceMotion && (
            <button
              type="button"
              onClick={() => setPaused(!paused)}
              className="absolute right-4 top-4 rounded-full
              border border-white/20 px-4 py-2 text-xs
              text-white/70 hover:text-accent"
            >
              {paused ? "Resume motion" : "Pause motion"}
            </button>
          )}

          <div className="pointer-events-none absolute bottom-8 left-6">
            <p className="text-[10px] tracking-[0.3em] text-accent">
              ARCHITECTURAL STUDY — 001
            </p>
            <p className="mt-2 text-xs text-white/40">
              Spaces. People. Intelligence.
            </p>
          </div>
        </motion.div>
      </section>

      <section
        id="platform"
        className="bg-[#f5f3ec] px-6 py-24 text-[#101c18] md:px-16"
      >
        <div className="mx-auto max-w-[1400px]">
          <p className="mb-6 text-xs font-semibold tracking-[0.3em]">
            01 — THE PLATFORM
          </p>

          <h2 className="max-w-4xl font-serif text-5xl leading-tight md:text-8xl">
            Clarity in every space.
          </h2>

          <div className="mt-16 grid gap-12 md:grid-cols-3">
            {features.map((feature) => (
              <motion.article
                key={feature.number}
                initial={reduceMotion ? false : { opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: reduceMotion ? 0 : 0.7 }}
                className="border-t border-black/20 pt-8"
              >
                <span className="text-sm text-black/50">
                  / {feature.number}
                </span>

                <h3 className="mt-8 font-serif text-4xl">
                  {feature.title}
                </h3>

                <p className="mt-5 text-sm leading-relaxed text-black/60">
                  {feature.description}
                </p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-6 px-6 py-12 md:px-16">
        <span className="text-2xl font-bold tracking-tighter">
          rent360.
        </span>
        <span className="text-xs text-white/40">
          Property ownership, beautifully simplified.
        </span>
        <span className="text-xs text-white/40">
          © 2026 Rent360
        </span>
      </footer>
    </main>
  );
}
