"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { MultiverseCanvas } from "./MultiverseCanvas";

type SpriteId = "owl" | "snitch" | "spider" | "emblem";

const SPRITE_META: Record<
  SpriteId,
  { label: string; mode: "gold" | "crimson" | "cyan" | "mixed"; accent: string }
> = {
  owl: {
    label: "Owl Post · Old Magic Awakens",
    mode: "gold",
    accent: "border-[#e7c275]/55 text-[#fce3a2]",
  },
  snitch: {
    label: "Golden Snitch · Catch the Moment",
    mode: "gold",
    accent: "border-[#ffd97a]/60 text-[#ffe6a6]",
  },
  spider: {
    label: "Spider-Verse Crest · Next Era",
    mode: "crimson",
    accent: "border-[#ff4d6a]/60 text-[#ff93a3]",
  },
  emblem: {
    label: "Web Dimension · Multiverse Open",
    mode: "cyan",
    accent: "border-[#38bdf8]/60 text-[#9ce0ff]",
  },
};

export function UdhayamComingSoon() {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [activePop, setActivePop] = useState<SpriteId | null>(null);
  const [toast, setToast] = useState<{ text: string; accent: string } | null>(null);
  const [interacted, setInteracted] = useState(false);

  const burstRef = useRef<
    ((x: number, y: number, mode?: "gold" | "crimson" | "cyan" | "mixed") => void) | null
  >(null);
  const popTimer = useRef<number | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    const updateParallaxFromPoint = (clientX: number, clientY: number) => {
      const nx = Math.max(-1, Math.min(1, (clientX / window.innerWidth - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, (clientY / window.innerHeight - 0.5) * 2));
      setParallax({ x: nx, y: ny });
    };

    const handleMove = (e: PointerEvent) => {
      updateParallaxFromPoint(e.clientX, e.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      updateParallaxFromPoint(t.clientX, t.clientY);
    };

    const handleTouchEnd = () => {
      setParallax({ x: 0, y: 0 });
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      if (popTimer.current) window.clearTimeout(popTimer.current);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const handleStageTap = (e: React.MouseEvent<HTMLElement>) => {
    setInteracted(true);
    burstRef.current?.(e.clientX, e.clientY, "mixed");
  };

  const handleSpriteTap = (id: SpriteId, e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setInteracted(true);
    const meta = SPRITE_META[id];
    const rect = e.currentTarget.getBoundingClientRect();
    burstRef.current?.(rect.left + rect.width / 2, rect.top + rect.height / 2, meta.mode);

    setActivePop(id);
    if (popTimer.current) window.clearTimeout(popTimer.current);
    popTimer.current = window.setTimeout(() => setActivePop(null), 580);

    setToast({ text: meta.label, accent: meta.accent });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2200);
  };

  const px = parallax.x;
  const py = parallax.y;

  return (
    <main
      onClick={handleStageTap}
      className="relative h-[100svh] w-full overflow-hidden bg-[#05050b] text-white flex flex-col select-none touch-manipulation"
    >
      {/* Layer 0A: Desktop 16:9 Split-Realm Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute -inset-8 z-0 transition-transform duration-700 ease-out will-change-transform"
        style={{
          transform: `translate3d(${px * -10}px, ${py * -7}px, 0) scale(1.06)`,
        }}
      >
        <Image
          src="/images/split-backdrop-v2.webp"
          alt=""
          fill
          preload
          loading="eager"
          fetchPriority="high"
          quality={90}
          sizes="100vw"
          className="object-cover object-center brightness-[1.24] contrast-[1.06]"
        />
      </div>

      {/* Layer 0B: Bespoke Mobile 9:16 Portrait Backdrop (full constellations + webs + Hogwarts + Manhattan!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none sm:hidden absolute -inset-4 z-0 transition-transform duration-500 ease-out will-change-transform"
        style={{
          transform: `translate3d(${px * -8}px, ${py * -6}px, 0) scale(1.04)`,
        }}
      >
        <Image
          src="/images/mobile-backdrop.webp"
          alt=""
          fill
          preload
          loading="eager"
          fetchPriority="high"
          quality={90}
          sizes="100vw"
          className="object-cover object-center brightness-[1.18] contrast-[1.06]"
        />
      </div>

      {/* Layer 1: Subtle edge vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            "radial-gradient(ellipse 68% 62% at 50% 48%, transparent 0%, rgba(4,4,10,0.28) 100%)",
        }}
      />

      {/* Layer 2: Ambient embers, stars, cursor trail & tap bursts */}
      <MultiverseCanvas paused={false} realm="fusion" burstRef={burstRef} />

      {/* ==================== INTERACTIVE FLOATING CHARACTERS (ALL VIEWPORTS!) ==================== */}
      {/* LEFT 1: Snowy Owl with wax-sealed scroll */}
      <button
        type="button"
        onClick={(e) => handleSpriteTap("owl", e)}
        aria-label="Tap the snowy owl"
        className={`absolute top-[11%] left-[4%] sm:top-[14%] sm:left-[4%] lg:left-[6%] w-[82px] sm:w-28 md:w-36 lg:w-44 z-[15] cursor-pointer focus:outline-none transition-transform duration-500 ${
          activePop === "owl" ? "anim-pop" : ""
        }`}
        style={{
          transform: `translate3d(${px * 16}px, ${py * 12}px, 0)`,
        }}
      >
        <Image
          src="/images/owl-sharp.webp"
          alt=""
          width={480}
          height={435}
          quality={90}
          sizes="(max-width: 640px) 84px, (max-width: 1024px) 144px, 176px"
          className="w-full h-auto anim-owl drop-shadow-[0_0_24px_rgba(245,205,112,0.38)]"
          draggable={false}
        />
      </button>

      {/* LEFT 2: Golden Snitch fluttering above Hogwarts */}
      <button
        type="button"
        onClick={(e) => handleSpriteTap("snitch", e)}
        aria-label="Tap the golden snitch"
        className={`absolute bottom-[15%] left-[6%] sm:bottom-[18%] sm:left-[12%] lg:left-[15%] w-[68px] sm:w-18 lg:w-24 z-[15] cursor-pointer focus:outline-none transition-transform duration-500 ${
          activePop === "snitch" ? "anim-pop" : ""
        }`}
        style={{
          transform: `translate3d(${px * 22}px, ${py * -14}px, 0)`,
        }}
      >
        <Image
          src="/images/snitch-sharp.webp"
          alt=""
          width={320}
          height={185}
          quality={90}
          sizes="(max-width: 640px) 68px, 96px"
          className="w-full h-auto anim-snitch drop-shadow-[0_0_26px_rgba(255,215,105,0.68)]"
          draggable={false}
        />
      </button>

      {/* RIGHT 1: 3D Metallic Spider-Verse Spider Crest */}
      <button
        type="button"
        onClick={(e) => handleSpriteTap("spider", e)}
        aria-label="Tap the Spider-Verse crest"
        className={`absolute top-[11%] right-[4%] sm:top-[14%] sm:right-[4%] lg:right-[6%] w-[74px] sm:w-24 md:w-32 lg:w-40 z-[15] cursor-pointer focus:outline-none transition-transform duration-500 ${
          activePop === "spider" ? "anim-pop" : ""
        }`}
        style={{
          transform: `translate3d(${px * -16}px, ${py * 12}px, 0)`,
        }}
      >
        <Image
          src="/images/spider-crest.webp"
          alt=""
          width={420}
          height={504}
          quality={90}
          sizes="(max-width: 640px) 74px, (max-width: 1024px) 128px, 160px"
          className="w-full h-auto anim-spider drop-shadow-[0_0_28px_rgba(225,29,56,0.52)]"
          draggable={false}
        />
      </button>

      {/* RIGHT 2: Floating Neon Spider-Verse Mask & Glitch Web-Ring Emblem */}
      <button
        type="button"
        onClick={(e) => handleSpriteTap("emblem", e)}
        aria-label="Tap the Spider-Verse emblem"
        className={`absolute bottom-[14%] right-[6%] sm:bottom-[16%] sm:right-[11%] lg:right-[14%] w-[68px] sm:w-20 lg:w-28 z-[15] cursor-pointer focus:outline-none transition-transform duration-500 ${
          activePop === "emblem" ? "anim-pop" : ""
        }`}
        style={{
          transform: `translate3d(${px * -20}px, ${py * -14}px, 0)`,
        }}
      >
        <Image
          src="/images/spider-emblem-v2.webp"
          alt=""
          width={360}
          height={362}
          quality={90}
          sizes="(max-width: 640px) 68px, 112px"
          className="w-full h-auto anim-emblem"
          draggable={false}
        />
      </button>

      {/* ==================== MINIMAL TOP BAR ==================== */}
      <header className="relative z-20 w-full px-5 sm:px-8 pt-5 sm:pt-6 pointer-events-none">
        <div className="mx-auto flex max-w-7xl items-center justify-end">
          <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.26em] uppercase text-white/85 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
            KIT / Coimbatore
          </span>
        </div>
      </header>

      {/* ==================== CENTER COMING SOON HERO ==================== */}
      <section className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 sm:px-6 -mt-8 text-center pointer-events-none">
        {/* Institutional Header */}
        <p
          className="text-[10px] sm:text-xs md:text-sm font-semibold tracking-[0.2em] sm:tracking-[0.34em] uppercase text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)] max-w-[320px] sm:max-w-none leading-relaxed"
          style={{ fontFamily: "var(--font-cinzel)" }}
        >
          KIT - Kalaignarkarunanidhi Institute of Technology
        </p>
        <p
          className="mt-1 text-[10px] sm:text-xs tracking-[0.38em] uppercase text-white/80 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]"
          style={{ fontFamily: "var(--font-cinzel)" }}
        >
          Coimbatore
        </p>

        {/* Massive Sharp Fused 3D UDHAYAM Logo (LCP-optimized) */}
        <div
          className="relative mt-5 sm:mt-6 w-full max-w-[340px] sm:max-w-[540px] md:max-w-[660px] lg:max-w-[740px] transition-transform duration-700 ease-out"
          style={{
            transform: `translate3d(${px * 8}px, ${py * 5}px, 0)`,
          }}
        >
          <Image
            src="/images/udhayam-logo-sharp.webp"
            alt="UDHAYAM"
            width={1280}
            height={519}
            preload
            loading="eager"
            fetchPriority="high"
            quality={90}
            sizes="(max-width: 640px) 340px, (max-width: 1024px) 660px, 740px"
            className="relative w-full h-auto select-none anim-logo"
            draggable={false}
          />
        </div>

        {/* Clean Diamond Divider */}
        <div aria-hidden="true" className="mt-5 flex items-center gap-2.5 w-60 sm:w-96">
          <span className="h-2 w-2 rotate-45 border border-[#e7c275]" />
          <span className="h-px flex-1 bg-gradient-to-r from-[#e7c275] via-[#fff2c6] to-[#e11d38]" />
          <span className="h-2.5 w-2.5 rotate-45 border border-[#fff2d2] bg-gradient-to-br from-[#e7c275]/75 to-[#e11d38]/75" />
          <span className="h-px flex-1 bg-gradient-to-r from-[#e11d38] via-[#ff4d6a] to-[#38bdf8]" />
          <span className="h-2 w-2 rotate-45 border border-[#38bdf8]" />
        </div>

        {/* Bold High-Contrast COMING SOON */}
        <div className="relative mt-5 inline-flex flex-col items-center">
          <h1
            className="text-3xl sm:text-5xl md:text-[54px] font-bold tracking-[0.26em] sm:tracking-[0.34em] uppercase text-white pl-[0.26em] sm:pl-[0.34em] leading-none"
            style={{
              fontFamily: "var(--font-cinzel)",
              textShadow:
                "0 2px 10px rgba(0,0,0,0.95), 0 0 26px rgba(231,194,117,0.42), 0 0 42px rgba(225,29,56,0.42)",
            }}
          >
            Coming Soon
          </h1>
          <span
            aria-hidden="true"
            className="mt-3 h-[2px] w-44 sm:w-64 rounded-full"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, #f5cf76 22%, #ffffff 50%, #ff2e4d 78%, #38bdf8 100%)",
              boxShadow:
                "0 0 14px rgba(245,207,118,0.5), 0 0 18px rgba(225,29,56,0.5)",
            }}
          />
        </div>

        {/* Subtle fading touch prompt on mobile only */}
        {!interacted && (
          <p className="sm:hidden mt-6 inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.22em] uppercase text-white/60 anim-hint">
            <Sparkles className="h-3 w-3 text-[#f5cf76]" />
            <span>Tap anywhere or touch the emblems</span>
          </p>
        )}
      </section>

      {/* Interactive character feedback toast */}
      {toast && (
        <div
          role="status"
          className={`pointer-events-none fixed bottom-6 left-1/2 -translate-x-1/2 z-50 whitespace-nowrap rounded-full border bg-[#090712]/85 px-4 py-1.5 text-[11px] font-medium tracking-wide backdrop-blur-md shadow-[0_10px_32px_rgba(0,0,0,0.65)] ${toast.accent}`}
        >
          {toast.text}
        </div>
      )}
    </main>
  );
}
