"use client";

import { useEffect, useRef } from "react";

interface MultiverseCanvasProps {
  paused: boolean;
  exclusionRef?: React.RefObject<HTMLElement | null>;
  headerExclusionRef?: React.RefObject<HTMLElement | null>;
}

interface TwinkleStar {
  nx: number;
  ny: number;
  size: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  tint: "white" | "blue" | "violet" | "rose" | "crimson";
  fourPoint: boolean;
}

export function MultiverseCanvas({
  paused,
  exclusionRef,
  headerExclusionRef,
}: MultiverseCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let time = 0;
    let excl = { left: 0, right: 0, top: 0, bottom: 0, valid: false };
    let headerExcl = { left: 0, right: 0, top: 0, bottom: 0, valid: false };
    const stars: TwinkleStar[] = [];

    const readBox = (ref?: React.RefObject<HTMLElement | null>) => {
      const el = ref?.current;
      if (!el || !canvas) {
        return { left: 0, right: 0, top: 0, bottom: 0, valid: false };
      }
      const cRect = canvas.getBoundingClientRect();
      const eRect = el.getBoundingClientRect();
      return {
        left: eRect.left - cRect.left,
        right: eRect.right - cRect.left,
        top: eRect.top - cRect.top,
        bottom: eRect.bottom - cRect.top,
        valid: eRect.width > 0 && eRect.height > 0,
      };
    };

    const measureExclusion = () => {
      excl = readBox(exclusionRef);
      headerExcl = readBox(headerExclusionRef);
    };

    const createStar = (zone: "left" | "center" | "right", isMobile: boolean): TwinkleStar => {
      // Top section only (upper starry sky: 2% to 33% of page height), spanning all horizontal positions
      const ny = isMobile ? 0.02 + Math.random() * 0.24 : 0.02 + Math.random() * 0.31;
      const nx =
        zone === "left"
          ? 0.02 + Math.random() * 0.36
          : zone === "center"
            ? 0.36 + Math.random() * 0.28
            : 0.62 + Math.random() * 0.36;

      const roll = Math.random();
      let tint: TwinkleStar["tint"];
      if (zone === "left") {
        tint = roll < 0.45 ? "white" : roll < 0.72 ? "violet" : "blue";
      } else if (zone === "center") {
        tint = roll < 0.55 ? "white" : roll < 0.78 ? "violet" : "rose";
      } else {
        tint = roll < 0.42 ? "rose" : roll < 0.78 ? "crimson" : "white";
      }

      const fourPoint = isMobile
        ? Math.random() < 0.22
        : zone === "left"
          ? Math.random() < 0.42
          : Math.random() < 0.32;
      const sizeScale = isMobile ? 0.62 : 1;
      return {
        nx,
        ny,
        size:
          (fourPoint
            ? 1.9 + Math.random() * 2.2
            : 0.95 + Math.random() * 1.45) * sizeScale,
        baseAlpha: isMobile
          ? fourPoint
            ? 0.52 + Math.random() * 0.28
            : 0.38 + Math.random() * 0.34
          : fourPoint
            ? 0.72 + Math.random() * 0.28
            : 0.52 + Math.random() * 0.42,
        phase: Math.random() * Math.PI * 2,
        speed: 0.004 + Math.random() * 0.008,
        tint,
        fourPoint,
      };
    };

    let currentTier: "mobile" | "tablet" | "desktop" | null = null;

    const populateStars = () => {
      const nextTier: "mobile" | "tablet" | "desktop" =
        width < 640 ? "mobile" : width < 768 ? "tablet" : "desktop";
      if (nextTier === currentTier) return;
      currentTier = nextTier;
      stars.length = 0;

      const isMobileViewport = nextTier === "mobile";
      const leftCount = isMobileViewport ? 9 : nextTier === "tablet" ? 24 : 52;
      const centerCount = isMobileViewport ? 4 : nextTier === "tablet" ? 14 : 34;
      const rightCount = isMobileViewport ? 9 : nextTier === "tablet" ? 22 : 48;

      for (let i = 0; i < leftCount; i++) {
        stars.push(createStar("left", isMobileViewport));
      }
      for (let i = 0; i < centerCount; i++) {
        stars.push(createStar("center", isMobileViewport));
      }
      for (let i = 0; i < rightCount; i++) {
        stars.push(createStar("right", isMobileViewport));
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      measureExclusion();
      populateStars();
    };

    resize();
    window.addEventListener("resize", resize);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => measureExclusion());
      if (exclusionRef?.current) ro.observe(exclusionRef.current);
      if (headerExclusionRef?.current) ro.observe(headerExclusionRef.current);
    }

    const drawFourPointStar = (x: number, y: number, r: number, color: string) => {
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r * 1.85 : r * 0.45;
        const sx = x + Math.cos(angle) * rad;
        const sy = y + Math.sin(angle) * rad;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const starColorFor = (tint: TwinkleStar["tint"], alpha: number) => {
      switch (tint) {
        case "white":
          return `rgba(244, 248, 255, ${alpha})`;
        case "blue":
          return `rgba(186, 220, 255, ${alpha})`;
        case "violet":
          return `rgba(198, 142, 255, ${alpha})`;
        case "rose":
          return `rgba(252, 165, 165, ${alpha})`;
        case "crimson":
          return `rgba(220, 38, 38, ${alpha})`;
      }
    };

    const drawTwinkleStar = (s: TwinkleStar) => {
      const sx = s.nx * width;
      const sy = s.ny * height;
      if (
        (excl.valid &&
          sx >= excl.left - 12 &&
          sx <= excl.right + 12 &&
          sy >= excl.top - 12 &&
          sy <= excl.bottom + 12) ||
        (headerExcl.valid &&
          sx >= headerExcl.left - 14 &&
          sx <= headerExcl.right + 14 &&
          sy >= headerExcl.top - 10 &&
          sy <= headerExcl.bottom + 10)
      ) {
        return;
      }
      const wave = 0.5 + 0.5 * Math.sin(s.phase + time * s.speed);
      const glint = Math.pow(wave, 1.8);
      const a = Math.max(0, Math.min(1, s.baseAlpha * (0.08 + 0.92 * glint)));
      const col = starColorFor(s.tint, a);

      ctx.shadowBlur = s.fourPoint ? 9 + 14 * glint : 5 + 7 * glint;
      ctx.shadowColor = starColorFor(s.tint, Math.min(1, a * 1.25));

      if (s.fourPoint) {
        drawFourPointStar(sx, sy, s.size * (0.72 + 0.55 * glint), col);
      } else {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(sx, sy, s.size * (0.8 + 0.32 * glint), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      if (!pausedRef.current) {
        time += 1;
      }

      for (let i = 0; i < stars.length; i++) {
        drawTwinkleStar(stars[i]);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [exclusionRef, headerExclusionRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full z-[6]"
    />
  );
}
