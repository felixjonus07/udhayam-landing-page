"use client";

import { useEffect, useRef } from "react";

interface MultiverseCanvasProps {
  paused: boolean;
  realm: "wizarding" | "fusion" | "spiderverse";
  burstRef?: React.MutableRefObject<
    ((x: number, y: number, mode?: "gold" | "crimson" | "cyan" | "mixed") => void) | null
  >;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  kind: "gold" | "crimson" | "cyan" | "seam";
  twinkle: number;
  gravity?: number;
}

export function MultiverseCanvas({ paused, realm, burstRef }: MultiverseCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  const realmRef = useRef(realm);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    realmRef.current = realm;
  }, [realm]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const particles: Particle[] = [];
    const trail: Particle[] = [];
    const bursts: Particle[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnAmbient = (initial = false): Particle => {
      const r = realmRef.current;
      const roll = Math.random();
      let kind: Particle["kind"] = "gold";
      let x = Math.random() * width;

      if (r === "wizarding") {
        kind = roll < 0.9 ? "gold" : "seam";
      } else if (r === "spiderverse") {
        kind = roll < 0.65 ? "crimson" : "cyan";
      } else {
        if (roll < 0.42) {
          kind = "gold";
          x = Math.random() * (width * 0.52);
        } else if (roll < 0.58) {
          kind = "seam";
          x = width * 0.5 + (Math.random() - 0.5) * (width * 0.16);
        } else if (roll < 0.86) {
          kind = "crimson";
          x = width * 0.48 + Math.random() * (width * 0.52);
        } else {
          kind = "cyan";
          x = width * 0.52 + Math.random() * (width * 0.48);
        }
      }

      const maxLife = 180 + Math.random() * 260;
      return {
        x,
        y: initial ? Math.random() * height : height + 10,
        vx: (Math.random() - 0.5) * (kind === "seam" ? 0.55 : 0.35),
        vy: -(0.22 + Math.random() * (kind === "seam" ? 0.72 : 0.45)),
        size: kind === "seam" ? 1.2 + Math.random() * 2.1 : 1 + Math.random() * 2.4,
        alpha: 0.35 + Math.random() * 0.58,
        life: initial ? Math.random() * maxLife : 0,
        maxLife,
        kind,
        twinkle: Math.random() * Math.PI * 2,
      };
    };

    const spawnBurst = (
      bx: number,
      by: number,
      mode?: "gold" | "crimson" | "cyan" | "mixed"
    ) => {
      const count = width < 640 ? 28 : 22;
      const pickKind = (): Particle["kind"] => {
        if (mode === "gold") return Math.random() < 0.82 ? "gold" : "seam";
        if (mode === "crimson") return Math.random() < 0.75 ? "crimson" : "cyan";
        if (mode === "cyan") return Math.random() < 0.65 ? "cyan" : "crimson";
        if (bx < width * 0.42) return Math.random() < 0.8 ? "gold" : "seam";
        if (bx > width * 0.58) return Math.random() < 0.65 ? "crimson" : "cyan";
        const r = Math.random();
        return r < 0.35 ? "gold" : r < 0.7 ? "crimson" : "cyan";
      };

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const speed = 1.6 + Math.random() * 4.4;
        bursts.push({
          x: bx,
          y: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          size: 1.8 + Math.random() * 3.1,
          alpha: 0.95,
          life: 0,
          maxLife: 34 + Math.random() * 28,
          kind: pickKind(),
          twinkle: Math.random() * Math.PI * 2,
          gravity: 0.055,
        });
      }
      // Keep buffer bounded
      if (bursts.length > 220) {
        bursts.splice(0, bursts.length - 220);
      }
    };

    if (burstRef) {
      burstRef.current = spawnBurst;
    }

    resize();
    window.addEventListener("resize", resize);

    const AMBIENT_COUNT = width < 768 ? 50 : 95;
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      particles.push(spawnAmbient(true));
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (pausedRef.current) return;
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      if (px < 0 || py < 0 || px > rect.width || py > rect.height) return;

      const r = realmRef.current;
      let kind: Particle["kind"];
      if (r === "wizarding") {
        kind = "gold";
      } else if (r === "spiderverse") {
        kind = Math.random() < 0.7 ? "crimson" : "cyan";
      } else {
        const distCenter = Math.abs(px - rect.width / 2);
        if (distCenter < rect.width * 0.08) {
          kind = "seam";
        } else if (px < rect.width / 2) {
          kind = "gold";
        } else {
          kind = Math.random() < 0.72 ? "crimson" : "cyan";
        }
      }

      if (trail.length < 70) {
        for (let k = 0; k < 2; k++) {
          trail.push({
            x: px + (Math.random() - 0.5) * 10,
            y: py + (Math.random() - 0.5) * 10,
            vx: (Math.random() - 0.5) * 1.4,
            vy: (Math.random() - 0.5) * 1.4 - 0.4,
            size: 1.4 + Math.random() * 2.2,
            alpha: 0.9,
            life: 0,
            maxLife: 26 + Math.random() * 22,
            kind,
            twinkle: Math.random() * Math.PI * 2,
          });
        }
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const colorFor = (kind: Particle["kind"], alpha: number) => {
      switch (kind) {
        case "gold":
          return `rgba(247, 211, 122, ${alpha})`;
        case "crimson":
          return `rgba(255, 58, 88, ${alpha})`;
        case "cyan":
          return `rgba(74, 200, 255, ${alpha})`;
        case "seam":
          return `rgba(255, 242, 214, ${alpha})`;
      }
    };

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

    const drawDiamond = (x: number, y: number, r: number, color: string) => {
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y - r * 1.35);
      ctx.lineTo(x + r * 0.95, y);
      ctx.lineTo(x, y + r * 1.35);
      ctx.lineTo(x - r * 0.95, y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawParticle = (p: Particle) => {
      const progress = p.life / p.maxLife;
      const fade = Math.sin(Math.min(1, progress) * Math.PI);
      const pulse = 0.72 + 0.28 * Math.sin(p.twinkle + p.life * 0.08);
      const a = Math.max(0, Math.min(1, p.alpha * fade * pulse));
      const col = colorFor(p.kind, a);

      ctx.shadowBlur = p.kind === "seam" ? 16 : 11;
      ctx.shadowColor = colorFor(p.kind, Math.min(1, a * 1.1));

      if (p.kind === "gold" && p.size > 2.2) {
        drawFourPointStar(p.x, p.y, p.size, col);
      } else if ((p.kind === "cyan" || p.kind === "crimson") && p.gravity && p.size > 2.3) {
        drawDiamond(p.x, p.y, p.size, col);
      } else {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!pausedRef.current) {
          p.x += p.vx;
          p.y += p.vy;
          p.life += 1;
          if (p.life >= p.maxLife || p.y < -16) {
            particles[i] = spawnAmbient(false);
            continue;
          }
        }
        drawParticle(p);
      }

      for (let i = trail.length - 1; i >= 0; i--) {
        const t = trail[i];
        if (!pausedRef.current) {
          t.x += t.vx;
          t.y += t.vy;
          t.life += 1;
        }
        if (t.life >= t.maxLife) {
          trail.splice(i, 1);
          continue;
        }
        drawParticle(t);
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        if (!pausedRef.current) {
          b.x += b.vx;
          b.y += b.vy;
          b.vx *= 0.96;
          b.vy = b.vy * 0.96 + (b.gravity ?? 0);
          b.life += 1;
        }
        if (b.life >= b.maxLife) {
          bursts.splice(i, 1);
          continue;
        }
        drawParticle(b);
      }

      if (trail.length > 2) {
        ctx.lineWidth = 0.7;
        for (let i = trail.length - 1; i > 0; i--) {
          const a = trail[i];
          const b = trail[i - 1];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 42) {
            const fade = (1 - a.life / a.maxLife) * 0.35;
            ctx.strokeStyle = colorFor(a.kind, fade);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      if (burstRef) burstRef.current = null;
    };
  }, [burstRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full z-[6]"
    />
  );
}
