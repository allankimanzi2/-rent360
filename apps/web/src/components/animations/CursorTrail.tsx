
"use client";

import { useEffect, useRef } from "react";

type Point = {
  x: number;
  y: number;
  opacity: number;
};

export default function CursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    const media = window.matchMedia(
      "(pointer: fine) and (prefers-reduced-motion: no-preference)"
    );

    if (!media.matches) return;

    let points: Point[] = [];
    let frame = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = window.innerWidth * ratio;
      canvas.height = window.innerHeight * ratio;

      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;

      points.push({
        x: event.clientX,
        y: event.clientY,
        opacity: 1,
      });

      if (points.length > 35) points.shift();
    };

    const animate = () => {
      ctx.clearRect(
        0,
        0,
        window.innerWidth,
        window.innerHeight
      );

      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (let i = 1; i < points.length; i++) {
        const previous = points[i - 1];
        const current = points[i];

        ctx.beginPath();
        ctx.moveTo(previous.x, previous.y);
        ctx.lineTo(current.x, current.y);

        ctx.strokeStyle =
          `rgba(201, 237, 180, ${current.opacity * 0.65})`;

        ctx.lineWidth = current.opacity * 2;
        ctx.stroke();
      }

      points = points
        .map((point) => ({
          ...point,
          opacity: point.opacity * 0.91,
        }))
        .filter((point) => point.opacity > 0.02);

      frame = requestAnimationFrame(animate);
    };

    resize();
    animate();

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full motion-reduce:hidden"
    />
  );
}
