"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, ArrowDown } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const chapters = [
  {
    number: "01",
    label: "Arrival",
    title: "Every property begins with a vision.",
    description:
      "From entire developments to individually owned apartments, bring your property portfolio into one connected perspective.",
    image: "/images/architecture/exterior.webp",
    alt: "Contemporary residential apartment architecture",
    color: "#34483c",
  },
  {
    number: "02",
    label: "Living",
    title: "More than four walls.",
    description:
      "Behind every rental unit is a living space. Manage the details that make property ownership more meaningful.",
    image: "/images/architecture/living.webp",
    alt: "Contemporary apartment living room",
    color: "#756c50",
  },
  {
    number: "03",
    label: "Belonging",
    title: "Spaces that become homes.",
    description:
      "Connect tenants, rental agreements and property responsibilities through a thoughtfully designed management experience.",
    image: "/images/architecture/bedroom.webp",
    alt: "Warm minimalist apartment bedroom",
    color: "#80725d",
  },
  {
    number: "04",
    label: "Perspective",
    title: "See beyond the individual property.",
    description:
      "Understand your portfolio, discover rental potential and make informed decisions about the spaces you own.",
    image: "/images/architecture/terrace.webp",
    alt: "Contemporary rooftop terrace overlooking a city",
    color: "#3f5145",
  },
];

export default function CinematicExperience() {
  const container = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);

  const [active, setActive] = useState(0);

  const [failedImages, setFailedImages] =
    useState<string[]>([]);

  useEffect(() => {
    const root = container.current;
    if (!root) return;

    gsap.registerPlugin(ScrollTrigger);

    const scenes = Array.from(
      root.querySelectorAll<HTMLElement>("[data-scene]")
    );

    const media = gsap.matchMedia();

    media.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        scenes.forEach((scene, index) => {
          const image = scene.querySelector("[data-image]");
          const content = scene.querySelector("[data-content]");

          if (image) {
            gsap.fromTo(
              image,
              { scale: 1.15, yPercent: -3 },
            {
              scale: 1.10,
              yPercent: 3,
                ease: "none",
                scrollTrigger: {
                  trigger: scene,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 1.2,
                },
              }
            );
          }

          if (content) {
            gsap.fromTo(
              content,
              { opacity: 0, y: 32 },
              {
                opacity: 1,
                y: 0,
                duration: 0.9,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: scene,
                  start: "top 75%",
                  once: true,
                },
              }
            );
          }

          ScrollTrigger.create({
            trigger: scene,
            start: "top center",
            end: "bottom center",
            onEnter: () => setActive(index),
            onEnterBack: () => setActive(index),
          });
        });

        if (progress.current) {
          gsap.fromTo(
            progress.current,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: "none",
              scrollTrigger: {
                trigger: root,
                start: "top top",
                end: "bottom bottom",
                scrub: true,
              },
            }
          );
        }
      }
    );

    return () => media.revert();
  }, []);

  return (
    <section
      ref={container}
      id="cinematic"
      className="relative bg-[#101c18] text-[#f5f3ec]"
    >
      <div className="mx-auto max-w-[1500px] px-6 py-20 md:px-12 md:py-28">

        <p className="text-xs tracking-[0.25em] text-accent">
          03 — LIVING ARCHITECTURE
        </p>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
          <h2 className="font-serif text-[clamp(3.5rem,7vw,7rem)] leading-none">
            Beyond the
            <span className="block italic text-accent">
              blueprint.
            </span>
          </h2>

          <p className="max-w-sm text-sm leading-relaxed text-white/65">
            Discover property ownership through four
            perspectives. From the spaces we build to
            the possibilities they create.
          </p>
        </div>
      </div>

      <div className="sticky top-[3px] z-30 border-y border-white/15 bg-[#192a23]/95 px-6 py-4 backdrop-blur-md md:px-12">

        <nav
          aria-label="Architecture chapters"
          className="mx-auto grid max-w-[1400px] grid-cols-2 gap-4 md:grid-cols-4"
        >
          {chapters.map((chapter, index) => (
            <a
              key={chapter.number}
              href={`#architecture-${chapter.number}`}
              aria-current={
                active === index ? "location" : undefined
              }
              onClick={() => setActive(index)}
              className={`flex items-center gap-3 border-b pb-3 text-sm transition-colors ${
                active === index
                  ? "border-accent text-accent"
                  : "border-white/10 text-white/55 hover:text-white"
              }`}
            >
              <span className="text-[10px] opacity-70">
                {chapter.number}
              </span>

              {chapter.label}

              <ArrowUpRight
                size={14}
                className="ml-auto"
              />
            </a>
          ))}
        </nav>

        <div className="mx-auto mt-4 h-px max-w-[1400px] bg-white/10">
          <div
            ref={progress}
            className="h-full origin-left bg-accent"
          />
        </div>

      </div>

      {chapters.map((chapter) => (
        <article
          key={chapter.number}
          id={`architecture-${chapter.number}`}
          data-scene
          className="relative isolate flex min-h-[92svh] scroll-mt-32 items-end overflow-hidden border-b border-white/10 md:scroll-mt-24"
          style={{ backgroundColor: chapter.color }}
        >
          <div
            data-image
            className="absolute inset-0 -z-20"
          >
            {!failedImages.includes(chapter.image) && (
              <Image
                src={chapter.image}
                alt={chapter.alt}
                fill
                sizes="100vw"
                className="object-cover"
                onError={() =>
                  setFailedImages((previous) =>
                    previous.includes(chapter.image)
                      ? previous
                      : [...previous, chapter.image]
                  )
                }
              />
            )}

<div className="absolute inset-0 bg-gradient-to-tr from-black/15 to-transparent" />
          </div>

          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/75 via-black/25 to-transparent" />

          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-transparent to-black/5" />

          <div className="absolute left-6 right-6 top-8 flex items-center justify-between md:left-12 md:right-12">

            <span className="rounded-full border border-white/30 bg-black/20 px-4 py-2 text-[10px] tracking-[0.2em] text-white/80">
              RENT360 / ARCHITECTURAL SERIES
            </span>

            <span className="font-serif text-5xl text-white/60">
              {chapter.number}
            </span>

          </div>

          <div
            data-content
            className="relative mx-auto w-full max-w-[1500px] px-6 pb-14 pt-40 md:px-12 md:pb-20"
          >
            <p className="mb-5 text-xs uppercase tracking-[0.3em] text-accent">
              Chapter {chapter.number} — {chapter.label}
            </p>

            <h3 className="max-w-4xl font-serif text-[clamp(3rem,6.5vw,7rem)] leading-[0.95] text-white">
              {chapter.title}
            </h3>

            <p className="mt-6 max-w-md text-sm leading-relaxed text-white/85 md:text-base">
              {chapter.description}
            </p>

            <div className="mt-8 flex items-center gap-3 text-xs uppercase tracking-widest text-white/60">
              <ArrowDown size={16} />
              Continue exploring
            </div>

          </div>
        </article>
      ))}

      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-5 px-6 py-12 md:px-12">

        <p className="text-sm text-white/60">
          Architecture. Ownership. Intelligence.
        </p>

        <a
          href="/dashboard"
          className="inline-flex items-center gap-5 rounded-full bg-accent px-6 py-4 text-sm font-semibold text-background"
        >
          Discover your portfolio
          <ArrowUpRight size={18} />
        </a>

      </div>
    </section>
  );
}
