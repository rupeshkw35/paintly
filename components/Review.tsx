"use client";

import { Inter, Poppins } from "next/font/google";
import type { KeyboardEvent, PointerEvent } from "react";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import rawContent from "@/data/content.json";
import type { ContentData, ReviewItem, ReviewsVariantData } from "@/data/type";

const content: ContentData = rawContent;
const defaultReviewsData = content.Paintly.sections.Reviews.variants.PaintlyReviews1;

const inter = Inter({ subsets: ["latin"], weight: ["400", "500"], display: "swap" });
const poppins = Poppins({ subsets: ["latin"], weight: ["600"], style: ["normal", "italic"], display: "swap" });

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";
const REVEAL = `transition-[opacity,translate] duration-800 ${EASE} motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none`;
const GAP = 24;
const SLIDE_MS = 700;
const SWIPE_THRESHOLD = 50;

function StarIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 2.500 14.900 8.600l6.600.8-4.900 4.600 1.300 6.600L12 17.300l-5.900 3.300 1.300-6.600L2.500 9.400l6.600-.8L12 2.500Z" />
    </svg>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d={direction === "left" ? "M12.500 4 6.500 10l6 6" : "m7.500 4 6 6-6 6"} />
    </svg>
  );
}

function Stars({ value, label, size = "h-4 w-4" }: { value: number; label: string; size?: string }) {
  return (
    <span role="img" aria-label={`${value} ${label}`} className="flex items-center gap-0.5">
      {[0, 1, 2, 3, 4].map((index) => (
        <StarIcon key={index} className={`${size} ${index < Math.round(value) ? "text-[#FFD938]" : "text-slate-200"}`} />
      ))}
    </span>
  );
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function subscribeResize(callback: () => void) {
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
}

function getVisibleCount() {
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 768) return 2;
  return 1;
}

function useVisibleCount() {
  return useSyncExternalStore(subscribeResize, getVisibleCount, () => 3);
}

function useCountUp(target: number, run: boolean, duration = 1400) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!run) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frame = window.requestAnimationFrame(() => setValue(target));
      return () => window.cancelAnimationFrame(frame);
    }

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      setValue(target * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);

    return () => window.cancelAnimationFrame(frame);
  }, [target, run, duration]);

  return value;
}

function ReviewCard({ item, starsLabel }: { item: ReviewItem; starsLabel: string }) {
  return (
    <article
      className={`group relative flex w-full flex-col overflow-hidden rounded-[28px] border border-[#E3EEFB] bg-white p-7 transition-[translate,border-color,box-shadow] duration-500 ${EASE} hover:-translate-y-1 hover:border-[#BFDBFB] hover:shadow-[0_20px_44px_rgba(1,45,120,0.1)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-8`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-0 left-8 h-1 w-10 rounded-b-full bg-[#FFD938] transition-[width] duration-500 ${EASE} group-hover:w-20 motion-reduce:transition-none`}
      />

      <Stars value={item.rating} label={starsLabel} />

      <blockquote className="mt-5 flex-1 text-[16px] leading-[1.65] text-[#14173F]/85">{item.quote}</blockquote>

      <footer className="mt-7 flex items-center gap-3.5 border-t border-slate-100 pt-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EAF3FF] text-[14px] font-medium text-[#0266E6] transition-[background-color,color] duration-300 group-hover:bg-[#0266E6] group-hover:text-white motion-reduce:transition-none">
          {initials(item.name)}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-medium text-[#14173F]">{item.name}</span>
          <span className="block truncate text-[13.5px] text-slate-500">
            {item.role} · {item.service}
          </span>
        </span>
      </footer>
    </article>
  );
}

export default function Reviews({ data = defaultReviewsData }: { data?: ReviewsVariantData }) {
  const sectionRef = useRef<HTMLElement>(null);
  const startXRef = useRef(0);
  const total = data.items.length;
  const visible = useVisibleCount();
  const [inView, setInView] = useState(false);
  const [index, setIndex] = useState(total);
  const [animate, setAnimate] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [dragX, setDragX] = useState(0);
  const headingId = useId();
  const score = useCountUp(data.rating.score, inView);

  const reveal = (delay: number) => ({
    className: `${REVEAL} ${inView ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`,
    style: { transitionDelay: inView ? `${delay}ms` : "0ms" },
  });

  const go = useCallback((delta: number) => {
    setAnimate(true);
    setIndex((current) => current + delta);
  }, []);

  const jumpTo = useCallback(
    (target: number) => {
      setAnimate(true);
      setIndex(total + target);
    },
    [total],
  );

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (index >= total && index < total * 2) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(
      () => {
        setAnimate(false);
        setIndex((current) => (((current % total) + total) % total) + total);
      },
      reduced ? 0 : SLIDE_MS,
    );

    return () => window.clearTimeout(timer);
  }, [index, total]);

  useEffect(() => {
    if (animate) return;

    let second = 0;
    const first = window.requestAnimationFrame(() => {
      second = window.requestAnimationFrame(() => setAnimate(true));
    });

    return () => {
      window.cancelAnimationFrame(first);
      window.cancelAnimationFrame(second);
    };
  }, [animate]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    startXRef.current = event.clientX;
    setDragging(true);
    setDragX(0);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragX(event.clientX - startXRef.current);
  };

  const handlePointerEnd = () => {
    if (!dragging) return;
    const distance = dragX;
    setDragging(false);
    setDragX(0);
    if (Math.abs(distance) > SWIPE_THRESHOLD) go(distance < 0 ? 1 : -1);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") go(-1);
    if (event.key === "ArrowRight") go(1);
  };

  const cardWidth = `((100% - ${(visible - 1) * GAP}px) / ${visible})`;
  const trackStyle = {
    gap: `${GAP}px`,
    transform: `translateX(calc(${-index} * (${cardWidth} + ${GAP}px) + ${dragX}px))`,
  };
  const extended = [...data.items, ...data.items, ...data.items];
  const activeDot = index % total;

  const heading = reveal(0);
  const summary = reveal(140);
  const carousel = reveal(240);

  return (
    <section
      id="testimonial"
      ref={sectionRef}
      aria-labelledby={headingId}
      className={`${inter.className} relative w-full overflow-hidden bg-[#F8FBFE] py-18 antialiased`}
    >
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className={`max-w-[680px] ${heading.className}`} style={heading.style}>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#EAF3FF] px-4 py-2 text-[14px] font-medium text-[#0266E6]">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#FFD938]" />
              {data.eyebrow}
            </span>
            <h2
              id={headingId}
              className={`${poppins.className} mt-5 text-[clamp(32px,5vw,56px)] leading-[1.1] tracking-[-0.02em] text-[#14173F]`}
            >
              {data.headingPrefix}{" "}
              <span className="relative inline-block text-[#0266E6] italic">
                {data.headingHighlight}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 250 20"
                  preserveAspectRatio="none"
                  fill="currentColor"
                  className={`pointer-events-none absolute top-[88%] left-[3%] h-[0.15em] w-[94%] text-[#FFD93D] transition-[clip-path] delay-[700ms] duration-800 ${EASE} motion-reduce:transition-none ${
                    inView ? "[clip-path:inset(0_0_0_0)]" : "[clip-path:inset(0_100%_0_0)]"
                  }`}
                >
                  <path d="M2 17C60 8 150 2 242 3c8 0 9 8 1 8C160 9 80 13 4 20c-4 0-5-2-2-3Z" />
                </svg>
              </span>{" "}
              {data.headingSuffix}
            </h2>
            <p className="mt-5 max-w-[540px] text-[16px] leading-[1.6] text-slate-600 sm:text-[17px]">{data.description}</p>
          </div>

          <div className={`flex items-center gap-5 ${summary.className}`} style={summary.style}>
            <span className={`${poppins.className} text-[clamp(56px,7vw,76px)] leading-none tracking-[-0.03em] text-[#14173F] tabular-nums`}>
              {score.toFixed(1)}
            </span>
            <span className="flex flex-col gap-2 border-l border-[#D5E6FB] pl-5">
              <Stars value={data.rating.score} label={data.rating.starsLabel} size="h-5 w-5" />
              <span className="text-[14px] leading-[1.4] text-slate-600">{data.rating.basedOn}</span>
            </span>
          </div>
        </div>

        <div className={`mt-12 ${carousel.className}`} style={carousel.style}>
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label={data.sliderLabel}
            onKeyDown={handleKeyDown}
            className="-mx-2 -my-6 overflow-hidden px-2 py-6"
          >
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              style={trackStyle}
              className={`flex touch-pan-y select-none will-change-transform ${
                dragging ? "cursor-grabbing transition-none" : `cursor-grab transition-transform duration-700 ${EASE}`
              } ${animate ? "" : "transition-none!"} motion-reduce:transition-none`}
            >
              {extended.map((item, position) => (
                <div
                  key={`${item.id}-${position}`}
                  aria-hidden={Math.floor(position / total) !== 1}
                  style={{ width: `calc${cardWidth}` }}
                  className="flex flex-none"
                >
                  <ReviewCard item={item} starsLabel={data.rating.starsLabel} />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-1">
              {data.items.map((item, position) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`${data.selectLabel} ${item.name}`}
                  aria-current={position === activeDot}
                  onClick={() => jumpTo(position)}
                  className="flex h-6 cursor-pointer items-center px-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0266E6]"
                >
                  <span
                    className={`block h-2 rounded-full transition-[width,background-color] duration-500 ${EASE} motion-reduce:transition-none ${
                      position === activeDot ? "w-7 bg-[#0266E6]" : "w-2 bg-[#BFDBFB]"
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label={data.prevLabel}
                onClick={() => go(-1)}
                className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[#D5E6FB] bg-white text-[#0266E6] transition-[translate,background-color,color] duration-300 ${EASE} hover:-translate-x-0.5 hover:bg-[#0266E6] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0266E6] motion-reduce:transition-none`}
              >
                <Chevron direction="left" />
              </button>
              <button
                type="button"
                aria-label={data.nextLabel}
                onClick={() => go(1)}
                className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[#D5E6FB] bg-white text-[#0266E6] transition-[translate,background-color,color] duration-300 ${EASE} hover:translate-x-0.5 hover:bg-[#0266E6] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0266E6] motion-reduce:transition-none`}
              >
                <Chevron direction="right" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}