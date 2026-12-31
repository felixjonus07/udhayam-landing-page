"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Download, X } from "lucide-react";
import { MultiverseCanvas } from "./MultiverseCanvas";

export function UdhayamComingSoon() {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [brochureOpen, setBrochureOpen] = useState(false);
  const [brochureClosing, setBrochureClosing] = useState(false);

  const heroBoundsRef = useRef<HTMLDivElement | null>(null);
  const headerBoundsRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const closeBrochure = useCallback(() => {
    if (!brochureOpen || brochureClosing) return;
    setBrochureClosing(true);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setBrochureOpen(false);
      setBrochureClosing(false);
    }, 550);
  }, [brochureOpen, brochureClosing]);

  const openBrochure = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    setBrochureClosing(false);
    setBrochureOpen(true);
  };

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
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!brochureOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeBrochure();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [brochureOpen, closeBrochure]);

  const px = parallax.x;
  const py = parallax.y;

  return (
    <main className="relative h-[100svh] w-full overflow-hidden bg-[#05050b] text-white flex flex-col select-none touch-manipulation">
      {/* Layer 0A: Desktop / Tablet Split-Realm Backdrop */}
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

      {/* Layer 0B: Unified Mobile Portrait Framing of the Same New Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none sm:hidden absolute -inset-4 z-0 transition-transform duration-500 ease-out will-change-transform"
        style={{
          transform: `translate3d(${px * -8}px, ${py * -6}px, 0) scale(1.04)`,
        }}
      >
        <Image
          src="/images/split-backdrop-mobile-v2.webp"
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

      {/* Layer 1: Controlled violet-left / red-right atmospheric gradient & subtle edge vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            "linear-gradient(90deg, rgba(88, 28, 135, 0.14) 0%, transparent 46%, rgba(153, 27, 27, 0.24) 100%), radial-gradient(ellipse 68% 62% at 50% 48%, transparent 0%, rgba(4,4,10,0.34) 100%)",
        }}
      />

      {/* Layer 2: Twinkling background stars on both sides */}
      <MultiverseCanvas
        paused={false}
        exclusionRef={heroBoundsRef}
        headerExclusionRef={headerBoundsRef}
      />

      {/* ==================== INSTITUTIONAL HEADER ==================== */}
      <header className="relative z-20 w-full px-2.5 sm:px-14 md:px-16 pt-[13.5svh] sm:pt-14 md:pt-16 pointer-events-none text-center">
        <div ref={headerBoundsRef} className="mx-auto flex max-w-5xl flex-col items-center">
          <p
            className="text-[clamp(8.5px,2.55vw,13px)] sm:text-sm md:text-base lg:text-[18px] xl:text-[19px] font-bold tracking-[0.05em] sm:tracking-[0.16em] md:tracking-[0.19em] lg:tracking-[0.22em] xl:tracking-[0.24em] uppercase bg-clip-text text-transparent drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)] leading-snug whitespace-nowrap"
            style={{
              fontFamily: "var(--font-cinzel)",
              backgroundImage:
                "linear-gradient(90deg, #d8b4fe 0%, #f3e8ff 26%, #ffffff 50%, #fee2e2 74%, #fca5a5 100%)",
            }}
          >
            KIT - Kalaignarkarunanidhi Institute of Technology
          </p>
          <div className="mt-1.5 sm:mt-2 flex items-center justify-center gap-3 sm:gap-4">
            <span
              aria-hidden="true"
              className="h-px w-8 sm:w-14 bg-gradient-to-r from-transparent to-[#a78bfa]/75"
            />
            <p
              className="text-[10px] sm:text-xs md:text-sm font-semibold tracking-[0.34em] sm:tracking-[0.46em] uppercase text-[#ebe5f7]/85 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] pl-[0.34em] sm:pl-[0.46em]"
              style={{ fontFamily: "var(--font-cinzel)" }}
            >
              Coimbatore
            </p>
            <span
              aria-hidden="true"
              className="h-px w-8 sm:w-14 bg-gradient-to-l from-transparent to-[#ef4444]/75"
            />
          </div>
        </div>
      </header>

      {/* ==================== CENTER COMING ON HERO ==================== */}
      <section className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center px-1 sm:px-6 pb-[16svh] sm:pb-7 md:pb-8 text-center pointer-events-none">
        <div
          ref={heroBoundsRef}
          className="flex w-full flex-1 max-w-[480px] sm:max-w-[600px] md:max-w-[720px] lg:max-w-[820px] xl:max-w-[880px] flex-col items-center"
        >
          {/* Equal top spacer on desktop; slightly tighter on mobile */}
          <div aria-hidden="true" className="flex-[0.8] sm:flex-1 min-h-4" />

          {/* Massive Sharp Fused 3D UDHAYAM Logo (LCP-optimized) */}
          <div className="relative w-full">
            <Image
              src="/images/udhayam-logo-v3.webp"
              alt="UDHAYAM"
              width={1400}
              height={452}
              preload
              loading="eager"
              fetchPriority="high"
              quality={90}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 720px, 880px"
              className="relative w-full h-auto scale-x-[1.03] scale-y-[1.16] sm:scale-x-100 sm:scale-y-100 select-none"
              draggable={false}
            />
          </div>

          {/* Equal bottom spacer on desktop; slightly balanced on mobile */}
          <div aria-hidden="true" className="flex-[1.05] sm:flex-1 min-h-4" />

          {/* Coming On + Event Dates Block */}
          <div className="flex w-full flex-col items-center">
            {/* Clean Diamond Divider */}
            <div
              aria-hidden="true"
              className="flex items-center gap-2.5 w-[88vw] max-w-[360px] sm:w-[460px] sm:max-w-none md:w-[540px] lg:w-[610px] xl:w-[650px]"
            >
              <span className="h-2 w-2 rotate-45 border border-[#8b5cf6]" />
              <span className="h-px flex-1 bg-gradient-to-r from-[#7c3aed] via-[#c4b5fd] to-[#dc2626]" />
              <span className="h-2.5 w-2.5 rotate-45 border border-[#f3e8ff] bg-gradient-to-br from-[#7c3aed]/80 to-[#b91c1c]/80" />
              <span className="h-px flex-1 bg-gradient-to-r from-[#dc2626] via-[#b91c1c] to-[#7f1d1d]" />
              <span className="h-2 w-2 rotate-45 border border-[#dc2626]" />
            </div>

            {/* Sleek Wide High-Contrast COMING ON */}
            <div className="relative mt-3.5 sm:mt-4 inline-flex flex-col items-center">
              <h1
                className="text-lg sm:text-xl md:text-2xl lg:text-[28px] font-bold tracking-[0.78em] sm:tracking-[0.95em] md:tracking-[1.05em] lg:tracking-[1.15em] xl:tracking-[1.25em] uppercase text-white pl-[0.78em] sm:pl-[0.95em] md:pl-[1.05em] lg:pl-[1.15em] xl:pl-[1.25em] leading-none whitespace-nowrap"
                style={{
                  fontFamily: "var(--font-cinzel)",
                  textShadow: "0 2px 10px rgba(0,0,0,0.95)",
                }}
              >
                Coming On
              </h1>
              <span
                aria-hidden="true"
                className="mt-2.5 sm:mt-3 h-[2px] w-[88vw] max-w-[360px] sm:w-[460px] sm:max-w-none md:w-[540px] lg:w-[610px] xl:w-[650px] rounded-full"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, #7c3aed 18%, #a78bfa 36%, #f5f5f5 50%, #dc2626 68%, #991b1b 85%, transparent 100%)",
                }}
              />
            </div>

            {/* FEB 2K27 Event Dates Graphic */}
            <div className="relative mt-2.5 sm:mt-3 md:mt-4 w-[90vw] max-w-[375px] sm:w-full sm:max-w-[460px] md:max-w-[540px] lg:max-w-[610px] xl:max-w-[650px]">
              <Image
                src="/images/feb-2k27-dates.webp"
                alt="FEB 2K27 — 26.02.2027 / 27.02.2027"
                width={1280}
                height={385}
                preload
                loading="eager"
                fetchPriority="high"
                quality={90}
                sizes="(max-width: 640px) 90vw, (max-width: 1024px) 540px, 650px"
                className="relative w-full aspect-[3.6/1] sm:aspect-[4.15/1] object-fill select-none"
                draggable={false}
              />
            </div>

            {/* Stay Tuned Tagline */}
            <p
              className="mt-10 sm:mt-8 md:mt-9 text-[11px] sm:text-xs md:text-sm font-semibold tracking-[0.38em] sm:tracking-[0.46em] uppercase bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] pl-[0.38em] sm:pl-[0.46em]"
              style={{
                fontFamily: "var(--font-cinzel)",
                backgroundImage:
                  "linear-gradient(90deg, #c4b5fd 0%, #f5f3ff 45%, #ffffff 55%, #fca5a5 100%)",
              }}
            >
              Stay Tuned...
            </p>
          </div>
        </div>
      </section>

      {/* ==================== BOTTOM-RIGHT SPIDER-THEMED BROCHURE BUTTON ==================== */}
      <div className="fixed bottom-3 right-3 sm:bottom-7 sm:right-7 z-30 flex flex-col items-end gap-2">
        <button
          type="button"
          onClick={openBrochure}
          aria-label="Open UDHAYAM Brochure"
          className="group relative inline-flex items-center gap-1.5 sm:gap-2.5 overflow-hidden border border-[#dc2626]/75 bg-gradient-to-br from-[#19050a]/95 via-[#2c0810]/92 to-[#0d0306]/95 px-2.5 py-1 sm:px-3.5 sm:py-2 text-white backdrop-blur-md cursor-pointer transition-all duration-300 hover:border-[#ef4444] hover:bg-gradient-to-br hover:from-[#26070f]/95 hover:via-[#450a14]/95 hover:to-[#140409]/95 hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#dc2626] [clip-path:polygon(5px_0,100%_0,100%_calc(100%-5px),calc(100%-5px)_100%,0_100%,0_5px)] sm:[clip-path:polygon(7px_0,100%_0,100%_calc(100%-7px),calc(100%-7px)_100%,0_100%,0_7px)]"
          style={{
            boxShadow: "0 8px 22px rgba(0, 0, 0, 0.75)",
          }}
        >
          {/* Subtle Spiderweb Corner Filaments */}
          <svg
            aria-hidden="true"
            viewBox="0 0 64 48"
            className="pointer-events-none absolute -top-1 -right-1 h-7 w-9 sm:h-10 sm:w-12 text-[#dc2626]/30 transition-colors duration-300 group-hover:text-[#ef4444]/45"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.9"
          >
            <path d="M64 0 L34 48 M64 0 L14 36 M64 0 L4 18 M64 0 L48 48" />
            <path d="M54 0 C53 9 48 16 40 21 C34 25 27 27 20 27" />
            <path d="M43 0 C41 14 34 24 22 32 C15 36 8 38 2 38" />
          </svg>

          {/* Left Crimson Accent Rail */}
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-[2px] sm:w-[2.5px] bg-gradient-to-b from-[#ef4444] via-[#b91c1c] to-[#7f1d1d]"
          />

          {/* Left Small Spider Image */}
          <Image
            src="/images/spider-crest.webp"
            alt=""
            width={42}
            height={50}
            quality={90}
            className="relative h-3 w-auto sm:h-[18px] shrink-0 object-contain select-none transition-transform duration-300 group-hover:scale-110"
            draggable={false}
          />

          {/* Label */}
          <span
            className="relative text-[9px] sm:text-[11px] font-bold tracking-[0.16em] sm:tracking-[0.2em] uppercase text-white pl-[0.16em] sm:pl-[0.2em] leading-none"
            style={{ fontFamily: "var(--font-cinzel)" }}
          >
            Brochure
          </span>

          {/* Right Small Spider Image */}
          <Image
            src="/images/spider-crest.webp"
            alt=""
            width={42}
            height={50}
            quality={90}
            className="relative h-3 w-auto sm:h-[18px] shrink-0 object-contain select-none transition-transform duration-300 group-hover:scale-110"
            draggable={false}
          />
        </button>
      </div>

      {/* ==================== ANIME-STYLE BROCHURE POPUP MODAL ==================== */}
      {brochureOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="UDHAYAM 2027 Official Brochure"
          onClick={closeBrochure}
          className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#040209]/45 p-3 sm:p-5 backdrop-blur-[4px] ${
            brochureClosing ? "anim-modal-backdrop-out" : "anim-modal-backdrop-in"
          }`}
        >
          {/* Anime Impact Effects (speed-lines + shockwave burst on open) */}
          {!brochureClosing && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 anim-anime-speedlines"
                style={{
                  background:
                    "repeating-conic-gradient(from 0deg at 50% 50%, rgba(139,92,246,0.22) 0deg 2deg, transparent 2deg 9deg, rgba(220,38,38,0.26) 9deg 11deg, transparent 11deg 20deg)",
                  maskImage:
                    "radial-gradient(circle at 50% 50%, transparent 18%, black 65%)",
                  WebkitMaskImage:
                    "radial-gradient(circle at 50% 50%, transparent 18%, black 65%)",
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-[420px] w-[420px] sm:h-[580px] sm:w-[580px] rounded-full border-[3px] border-[#ef4444]/75 anim-anime-shockwave"
                style={{
                  boxShadow:
                    "inset 0 0 36px rgba(139,92,246,0.55), 0 0 42px rgba(220,38,38,0.6)",
                }}
              />
            </>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative flex max-h-[92svh] max-w-[94vw] sm:max-w-[700px] flex-col overflow-hidden rounded-lg border border-[#dc2626]/70 bg-[#0b0410]/70 backdrop-blur-md shadow-[0_24px_70px_rgba(0,0,0,0.8)] will-change-transform ${
              brochureClosing ? "anim-modal-card-out" : "anim-modal-card-in"
            }`}
          >
            {/* Diagonal Anime Energy Slash Gleam across the Poster */}
            {!brochureClosing && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 z-20 w-28 sm:w-36 opacity-0 anim-anime-slash"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(167,139,250,0.35) 30%, rgba(255,255,255,0.75) 50%, rgba(239,68,68,0.45) 72%, transparent 100%)",
                }}
              />
            )}

            {/* Modal Top Action Bar */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-[#1a0b2e]/80 via-[#120616]/75 to-[#2a070d]/80 px-3.5 py-2.5 sm:px-4">
              <div className="flex items-center gap-2">
                <Image
                  src="/images/spider-crest.webp"
                  alt=""
                  width={24}
                  height={29}
                  className="h-4 w-auto object-contain"
                  draggable={false}
                />
                <span
                  className="text-[11px] sm:text-xs font-bold tracking-[0.2em] uppercase text-white/95"
                  style={{ fontFamily: "var(--font-cinzel)" }}
                >
                  Brochure
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <a
                  href="/images/udhayam-brochure-2027.webp"
                  download="UDHAYAM-2027-Brochure.webp"
                  aria-label="Download Brochure"
                  className="inline-flex items-center gap-1.5 rounded border border-[#dc2626]/60 bg-[#2b0810]/85 px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase text-white transition-colors hover:border-[#ef4444] hover:bg-[#450a14]"
                >
                  <Download className="h-3.5 w-3.5 text-[#f87171]" />
                  <span className="hidden sm:inline">Download</span>
                </a>
                <button
                  type="button"
                  onClick={closeBrochure}
                  aria-label="Close Brochure"
                  className="inline-flex h-7 w-7 items-center justify-center rounded border border-white/15 bg-white/5 text-white/85 cursor-pointer transition-colors hover:border-[#ef4444]/70 hover:bg-[#dc2626]/25 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Brochure Poster Image (fits full height without scrolling, slightly wider horizontally) */}
            <div className="flex items-center justify-center overflow-hidden bg-[#07030b]/40 p-1.5 sm:p-2">
              <Image
                src="/images/udhayam-brochure-2027.webp"
                alt="KIT Coimbatore UDHAYAM 2027 Official Fest Brochure — February 26 & 27, 2027"
                width={736}
                height={1040}
                quality={95}
                loading="eager"
                sizes="(max-width: 640px) 92vw, 680px"
                className="h-auto max-h-[82svh] w-full sm:w-auto sm:h-[82svh] max-w-full sm:aspect-[0.84/1] sm:object-fill rounded object-contain select-none"
                draggable={false}
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
