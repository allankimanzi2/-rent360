"use client";

import { useState, useId } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Layers3, Minus, Plus } from "lucide-react";

export default function Architecture() {
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState(3);
  const reduce = useReducedMotion();
  const uid = useId();

  return (
    <div className="relative w-full overflow-hidden rounded-[2rem] border border-white/10 bg-[#14251d] p-4 md:p-5">

      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.25em] text-accent">
            ARCHITECTURAL STUDY — 002
          </p>
          <p className="mt-2 text-xs text-white/60">
            Interactive building anatomy
          </p>
        </div>

        <span className="rounded-full border border-accent/20 px-3 py-2 text-[10px] text-accent">
          LIVE MODEL
        </span>
      </div>

      <svg
        viewBox="0 -55 400 455"
        className="mx-auto w-full max-w-[360px] md:max-w-[min(380px,48svh)]"
        role="img"
        aria-label={`Illustrative apartment building, selected floor ${selected}`}
      >
        <defs>
          <pattern
            id={`${uid}-grid`}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M24 0H0V24"
              fill="none"
              stroke="#c9edb4"
              strokeOpacity=".08"
            />
          </pattern>

          <linearGradient id={`${uid}-stone`}>
            <stop offset="0%" stopColor="#c5c9ac" />
            <stop offset="100%" stopColor="#798d73" />
          </linearGradient>

          <linearGradient id={`${uid}-glass`}>
            <stop offset="0%" stopColor="#6e9180" />
            <stop offset="100%" stopColor="#203e32" />
          </linearGradient>
        </defs>

        <rect
          width="400"
          height="400"
          fill={`url(#${uid}-grid)`}
        />

        <circle
          cx="200"
          cy="200"
          r="168"
          fill="none"
          stroke="#c9edb4"
          strokeOpacity=".12"
          strokeDasharray="4 8"
        />

        <path
          d="M40 315 L220 251 L363 310 L183 378Z"
          fill="#293e30"
          stroke="#65806a"
        />

        {Array.from({ length: 5 }, (_, index) => (
          <motion.g
            key={index}
            initial={false}
            animate={{
              y: -index * (expanded ? 60 : 43),
            }}
            transition={{
              duration: reduce ? 0 : 0.65,
              ease: "easeInOut",
            }}
          >
            <path
              d="M85 281 L230 229 L323 275 L178 327Z"
              fill="#dedfce"
            />

            <path
              d="M94 244 L178 286 L178 319 L94 277Z"
              fill={
                selected === index + 1
                  ? "#c9edb4"
                  : "#a5af96"
              }
            />

            <path
              d="M178 286 L314 238 L314 271 L178 319Z"
              fill={
                selected === index + 1
                  ? "#b0d2a0"
                  : `url(#${uid}-stone)`
              }
            />

            <path
              d="M94 244 L230 196 L314 238 L178 286Z"
              fill="#c1a78b"
            />

            {Array.from({ length: 5 }, (_, w) => (
              <path
                key={w}
                d={`M${185 + w * 25} ${287 - w * 8.8}
                    l17 -6 v23 l-17 6Z`}
                fill={
                  selected === index + 1
                    ? "#dfce9e"
                    : `url(#${uid}-glass)`
                }
                stroke="#344c3d"
                strokeWidth=".8"
              />
            ))}

            {Array.from({ length: 3 }, (_, w) => (
              <path
                key={w}
                d={`M${101 + w * 24} ${250 + w * 12}
                    l18 9 v22 l-18 -9Z`}
                fill={`url(#${uid}-glass)`}
              />
            ))}

            <path
              d="M178 318 L314 270"
              stroke="#f5f3ec"
              strokeWidth="4"
            />
          </motion.g>
        ))}

        <motion.g
          initial={false}
          animate={{ y: expanded ? -252 : -184 }}
          transition={{
            duration: reduce ? 0 : 0.65,
            ease: "easeInOut",
          }}
        >
          <path
            d="M85 258 L230 206 L323 252 L178 304Z"
            fill="#e2e7d4"
          />

          <path
            d="M85 258 L178 304 L178 311 L85 265Z"
            fill="#94a48d"
          />

          <path
            d="M178 304 L323 252 L323 259 L178 311Z"
            fill="#adbea4"
          />

          <path
            d="M122 260 L217 226 L275 254 L180 288Z"
            fill="#66865d"
          />
        </motion.g>

        <text
          x="18"
          y="380"
          fontSize="10"
          fill="#9aada1"
          letterSpacing="2"
        >
          AXONOMETRIC / R360
        </text>
      </svg>

      <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-4">
        <span className="text-xs tracking-widest text-white/60">
          SELECT LEVEL
        </span>

        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((floor) => (
            <button
              key={floor}
              type="button"
              aria-label={`Select floor ${floor}`}
              aria-pressed={selected === floor}
              onClick={() => setSelected(floor)}
              className={`h-9 w-9 rounded-full text-xs transition-colors ${
                selected === floor
                  ? "bg-accent font-semibold text-background"
                  : "text-white/60 hover:bg-white/10"
              }`}
            >
              0{floor}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        className="mt-4 flex w-full items-center justify-between rounded-xl border border-white/15 px-4 py-3 text-sm text-accent transition-colors hover:bg-white/5"
      >
        <span className="flex items-center gap-3">
          <Layers3 size={18} />
          {expanded ? "Reassemble building" : "Explore building layers"}
        </span>

        {expanded ? <Minus size={17} /> : <Plus size={17} />}
      </button>
    </div>
  );
}
