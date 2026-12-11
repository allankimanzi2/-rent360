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

    let points: Point[] = [];
    let frame = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = window.innerWidth * ratio;
      canvas.height = window.innerHeight * ratio;

      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      points = [];
    };

    const animate = () => {
      frame = 0;

      ctx.clearRect(
        0, 0,
        window.innerWidth,
        window.innerHeight
      );

      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (let i = 1; i < points.length; i++) {
        const previous = points[i - 1];
        const current = points[i];

        if (
          Math.hypot(
            current.x - previous.x,
            current.y - previous.y
          ) > 100
        ) continue;

        ctx.beginPath();
        ctx.moveTo(previous.x, previous.y);
        ctx.lineTo(current.x, current.y);

        ctx.strokeStyle =
          `rgba(201, 237, 180, ${current.opacity * 0.6})`;

        ctx.lineWidth = current.opacity * 2;
        ctx.stroke();
      }

      points = points
        .map(point => ({
          ...point,
          opacity: point.opacity * 0.88,
        }))
        .filter(point => point.opacity > 0.02);

      if (points.length > 0 && media.matches) {
        frame = requestAnimationFrame(animate);
      }
    };

    const move = (event: PointerEvent) => {
      if (!media.matches || event.pointerType !== "mouse") return;

      points.push({
        x: event.clientX,
        y: event.clientY,
        opacity: 1,
      });

      if (points.length > 24) points.shift();

      if (!frame) {
        frame = requestAnimationFrame(animate);
      }
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      points = [];
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };

    const onPreferenceChange = () => {
      if (!media.matches) stop();
    };

    resize();

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);
    window.addEventListener("blur", stop);
    media.addEventListener("change", onPreferenceChange);

    return () => {
      stop();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("blur", stop);
      media.removeEventListener("change", onPreferenceChange);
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
