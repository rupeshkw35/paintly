"use client";

import Image from "next/image";
import Link from "next/link";
import { Bebas_Neue, Inter } from "next/font/google";
import type { PointerEvent } from "react";
import { useEffect, useId, useRef, useState } from "react";
import rawContent from "@/data/content.json";

/** Only the content.json fields this section uses. */
interface Photo {
  title: string;
  tag: string;
  description: string;
  href: string;
  linkText: string;
  image?: string;
  imageAlt?: string;
}

interface GalleryText {
  eyebrow: string;
  headingPrefix: string;
  headingHighlight: string;
  headingSuffix: string;
  description: string;
  viewProjectLabel: string;
  closeModalLabel: string;
  prevModalLabel: string;
  nextModalLabel: string;
  secondaryButton: string;
  secondaryButtonHref: string;
}

// Text comes from the Gallery section; the images come from your Services items.
const { sections } = rawContent.Paintly;
const defaultText: GalleryText = sections.Gallery.variants.PaintlyGallery1;
const defaultPhotos: Photo[] = sections.Services.variants.PaintlyServices1.items;

const bebas = Bebas_Neue({ subsets: ["latin"], weight: ["400"], display: "swap" });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap" });

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";
const REVEAL = `transition-[opacity,translate] duration-800 ${EASE} motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none`;
const ARROW =
  "hidden h-12 w-12 cursor-pointer items-center justify-center rounded-full border transition-[background-color,color,scale] duration-300 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:flex";
const VIEWER_BUTTON =
  "flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition-colors duration-300 hover:bg-[#FFD938] hover:text-[#14173F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const KEYFRAMES = `
  @keyframes pl-gallery-pop { from { opacity: 0; transform: scale(0.96); } }
`;

const PATHS = {
  left: "m15 18-6-6 6-6",
  right: "m9 18 6-6-6-6",
  close: "M6 6l12 12M18 6 6 18",
  open: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
};

function Icon({ path }: { path: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]">
      <path d={path} />
    </svg>
  );
}

export default function Gallery({
  text = defaultText,
  items = defaultPhotos,
}: {
  text?: GalleryText;
  items?: Photo[];
}) {
  const photos = items.filter((item) => Boolean(item.image));
  const count = photos.length;

  const [revealed, setRevealed] = useState(false);
  const [first, setFirst] = useState(0);
  const [perView, setPerView] = useState(4);
  const [hovered, setHovered] = useState<number | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const swipeStart = useRef<number | null>(null);
  const headingId = useId();

  const isOpen = openIndex !== null;
  const current = openIndex === null ? null : photos[openIndex];
  const canScroll = count > perView;
  // Like the reference, the second visible card is raised until you point at another.
  const active = hovered ?? Math.min(first + (perView > 1 ? 1 : 0), count - 1);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Track how many cards fit and which one is first in view.
  useEffect(() => {
    const track = trackRef.current;
    const card = track?.firstElementChild as HTMLElement | null;
    if (!track || !card) return;

    const measure = () => {
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const step = card.offsetWidth + gap;
      setPerView(Math.max(1, Math.floor((track.clientWidth + gap) / step)));
      setFirst(Math.round(track.scrollLeft / step));
    };

    measure();
    track.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      track.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [count]);

  // The native dialog traps focus, closes on Escape and restores focus afterwards.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen) return;

    dialog.showModal();
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  /** Moves the carousel by one card and wraps around at either end. */
  const slide = (direction: 1 | -1) => {
    const track = trackRef.current;
    const card = track?.firstElementChild as HTMLElement | null;
    if (!track || !card) return;

    setHovered(null);
    const end = track.scrollWidth - track.clientWidth;
    const step = card.offsetWidth + (parseFloat(getComputedStyle(track).columnGap) || 0);
    if (direction === 1 && track.scrollLeft >= end - 2) track.scrollTo({ left: 0, behavior: "smooth" });
    else if (direction === -1 && track.scrollLeft <= 2) track.scrollTo({ left: end, behavior: "smooth" });
    else track.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  const step = (delta: number) =>
    setOpenIndex((index) => (index === null ? index : (index + delta + count) % count));

  const onPointerUp = (event: PointerEvent) => {
    if (swipeStart.current === null) return;
    const distance = event.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(distance) > 50) step(distance < 0 ? 1 : -1);
  };

  const reveal = `${REVEAL} ${revealed ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`;

  return (
    <section
      id="gallery"
      ref={sectionRef}
      aria-labelledby={headingId}
      className={`${inter.className} relative w-full overflow-hidden bg-[linear-gradient(160deg,#0157C3,#0166DD)] py-20 text-[#14173F] antialiased lg:py-28`}
    >
      <style>{KEYFRAMES}</style>

      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 md:px-24 lg:px-[100px]">
        {/* Header */}
        <div className={`flex flex-col items-start gap-6 sm:flex-row sm:justify-between ${reveal}`}>
          <div>
            <p className="inline-flex items-center gap-3 text-[15px] font-semibold text-white">
              <span aria-hidden="true" className="h-[3px] w-8 rounded-full bg-[#FFD938]" />
              {text.eyebrow}
            </p>
            <h2 id={headingId} className={`${bebas.className} mt-3 text-[clamp(38px,4.4vw,60px)] leading-[1.02] text-white uppercase`}>
              <span className="sm:block">
                {text.headingPrefix}{" "}
                <span className="relative inline-block text-[#FFD93D]">
                  {text.headingHighlight}
                  <svg aria-hidden="true" viewBox="0 0 250 20" preserveAspectRatio="none" className="pointer-events-none absolute top-[94%] left-0 h-[0.15em] w-full fill-[#FFD938]">
                    <path d="M2 17C60 8 150 2 242 3c8 0 9 8 1 8C160 9 80 13 4 20c-4 0-5-2-2-3Z" />
                  </svg>
                </span>
              </span>{" "}
              <span className="sm:block">{text.headingSuffix}</span>
            </h2>
            <p className="mt-3 max-w-[520px] text-[16px] leading-[1.65] text-white/85">{text.description}</p>
          </div>
          <Link
            href={text.secondaryButtonHref}
            className="inline-flex h-12 w-[196px] shrink-0 items-center justify-center rounded-full bg-[#FFD938] text-[14px] font-medium text-[#14173F] shadow-[0_12px_26px_-12px_rgba(190,150,0,0.6)] transition-[translate,background-color] duration-300 hover:-translate-y-0.5 hover:bg-[#FFE460] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            {text.secondaryButton}
          </Link>
        </div>

        {count === 0 ? null : (
          <div className={`relative mt-6 lg:mt-8 ${reveal}`} style={{ transitionDelay: revealed ? "150ms" : "0ms" }}>
            {/* Padding gives the raised card and its shadow room inside the scroller. */}
            <ul
              ref={trackRef}
              onPointerLeave={() => setHovered(null)}
              className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pt-4 pb-28 [scrollbar-width:none] lg:gap-6 [&::-webkit-scrollbar]:hidden"
            >
              {photos.map((item, index) => {
                const raised = index === active;

                return (
                  <li
                    key={`${item.title}-${index}`}
                    className="relative aspect-[2/3] w-[82%] shrink-0 snap-start sm:w-[calc((100%-16px)/2)] md:w-[calc((100%-32px)/3)] lg:w-[calc((100%-72px)/4)]"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(index)}
                      onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(index)}
                      onFocus={() => setHovered(index)}
                      onBlur={() => setHovered(null)}
                      aria-label={`${text.viewProjectLabel}: ${item.title}`}
                      aria-haspopup="dialog"
                      className="absolute inset-0 block w-full cursor-pointer text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                    >
                      <span className="absolute inset-0 overflow-hidden bg-[#EEF4FD]">
                        <Image
                          src={item.image as string}
                          alt={item.imageAlt ?? item.title}
                          fill
                          sizes="(min-width: 1024px) 260px, (min-width: 768px) 30vw, (min-width: 640px) 45vw, 80vw"
                          className={`object-cover transition-[scale] duration-700 ${EASE} motion-reduce:transition-none ${raised ? "scale-105" : "scale-100"}`}
                        />
                      </span>

                      {/* Open icon */}
                      <span
                        aria-hidden="true"
                        className={`absolute top-4 right-4 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#0166E4] shadow-md transition-[opacity,scale] duration-400 ${EASE} motion-reduce:transition-none ${
                          raised ? "scale-100 opacity-100" : "scale-50 opacity-0"
                        }`}
                      >
                        <Icon path={PATHS.open} />
                      </span>

                      {/* Info panel: rises over the photo and drops just below it */}
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 top-[85%] flex min-h-[112px] flex-col items-center justify-center bg-white px-4 py-4 shadow-[0_24px_36px_-18px_rgba(0,30,90,0.55)] transition-[opacity,translate] duration-500 ${EASE} motion-reduce:transition-none ${
                          raised ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-5 opacity-0"
                        }`}
                      >
                        <span className="block text-[10px] font-semibold tracking-[0.14em] text-[#0166E4] uppercase">{item.tag}</span>
                        <span className={`${bebas.className} mt-1.5 block text-[20px] leading-[1.1] uppercase`}>{item.title}</span>
                        <span className="mt-2.5 block h-[3px] w-8 rounded-full bg-[#FFD938]" />
                        <span className="mt-2.5 block text-[12px] text-[#5A6478]">{text.viewProjectLabel}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Side arrows, centred on the photos */}
            {canScroll ? (
              <>
                <button
                  type="button"
                  onClick={() => slide(-1)}
                  aria-label={text.prevModalLabel}
                  className={`${ARROW} absolute top-[calc(50%-40px)] -left-[72px] -translate-y-1/2 border-[#14173F]/10 bg-white text-[#0166E4] shadow-[0_10px_24px_-14px_rgba(20,40,90,0.5)] hover:bg-[#FFD938] hover:text-[#14173F]`}
                >
                  <Icon path={PATHS.left} />
                </button>
                <button
                  type="button"
                  onClick={() => slide(1)}
                  aria-label={text.nextModalLabel}
                  className={`${ARROW} absolute top-[calc(50%-40px)] -right-[72px] -translate-y-1/2 border-[#FFD938] bg-[#FFD938] text-[#14173F] shadow-[0_14px_26px_-14px_rgba(0,30,90,0.8)] hover:border-white hover:bg-white`}
                >
                  <Icon path={PATHS.right} />
                </button>
              </>
            ) : null}
          </div>
        )}
      </div>

      {/* Popup viewer */}
      <dialog
        ref={dialogRef}
        aria-label={current?.title}
        onClose={() => setOpenIndex(null)}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") step(-1);
          if (event.key === "ArrowRight") step(1);
        }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-[#071836]/96 p-0 text-white backdrop:bg-transparent"
      >
        {current && openIndex !== null ? (
          <div className="flex h-full flex-col gap-4 p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <p aria-live="polite" className="text-[14px] text-white/80">
                {openIndex + 1} / {count}
              </p>
              <button type="button" onClick={() => dialogRef.current?.close()} aria-label={text.closeModalLabel} className={VIEWER_BUTTON}>
                <Icon path={PATHS.close} />
              </button>
            </div>

            {/* Swipe to change photo. Clicking the dark area closes the viewer. */}
            <div
              onClick={(event) => {
                if (event.target === event.currentTarget) dialogRef.current?.close();
              }}
              onPointerDown={(event) => {
                swipeStart.current = event.clientX;
              }}
              onPointerUp={onPointerUp}
              onPointerCancel={() => {
                swipeStart.current = null;
              }}
              className="flex min-h-0 flex-1 touch-pan-y items-center justify-center select-none"
            >
              <Image
                key={current.image}
                src={current.image as string}
                alt={current.imageAlt ?? current.title}
                width={1600}
                height={1200}
                sizes="(min-width: 1200px) 1200px, 100vw"
                draggable={false}
                className="h-auto max-h-full w-auto max-w-full object-contain motion-safe:animate-[pl-gallery-pop_0.45s_cubic-bezier(0.22,1,0.36,1)]"
              />
            </div>

            <div className="flex items-center justify-center gap-3 sm:gap-6">
              <button type="button" onClick={() => step(-1)} aria-label={text.prevModalLabel} className={VIEWER_BUTTON}>
                <Icon path={PATHS.left} />
              </button>
              <div className="min-w-0 max-w-[560px] flex-1 text-center">
                <p className={`${bebas.className} text-[26px] leading-[1.1] uppercase`}>{current.title}</p>
                <p className="mt-1 text-[14px] leading-[1.55] text-white/75 [@media(max-height:600px)]:hidden">{current.description}</p>
                <Link
                  href={current.href}
                  className="mt-3 inline-flex min-h-11 items-center rounded-full bg-[#FFD938] px-6 text-[13px] font-semibold text-[#14173F] transition-colors hover:bg-[#FFE460] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {current.linkText}
                </Link>
              </div>
              <button type="button" onClick={() => step(1)} aria-label={text.nextModalLabel} className={VIEWER_BUTTON}>
                <Icon path={PATHS.right} />
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </section>
  );
}