"use client";

import Image from "next/image";
import Link from "next/link";
import { Figtree } from "next/font/google";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";
import rawContent from "@/data/content.json";
import type { ContentData, ServicesVariantData } from "@/data/type";

const content: ContentData = rawContent;
const defaultServicesData =
  content.Paintly.sections.Services.variants.PaintlyServices1;

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";
const REVEAL = `transition-[opacity,translate] duration-700 ${EASE} motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none`;
const HOVER = "[@media(hover:hover)]";
const QUOTE_LABEL = "Get a quote";

/*
 * Panel switching.
 * Every service panel sits in the same grid cell. The selected one "rolls on" over the
 * previous one with a left-to-right clip-path wipe. A panel that is switched off keeps its
 * open clip and visibility for 800ms (longer than the 700ms wipe) so the incoming panel
 * always covers it, then it closes instantly and drops out of the tab order.
 */
const WIPE_ON =
  "[clip-path:inset(0_0_0_0)] [transition:clip-path_700ms_cubic-bezier(0.65,0,0.35,1)] motion-reduce:[transition:none]";
const WIPE_OFF =
  "[clip-path:inset(0_100%_0_0)] [transition:clip-path_0s_linear_800ms] motion-reduce:[transition:none]";
const PANEL_ON =
  "visible grid-rows-[1fr] lg:z-10 [transition:grid-template-rows_500ms_cubic-bezier(0.22,1,0.36,1),visibility_0s] motion-reduce:[transition:none]";
const PANEL_OFF =
  "invisible grid-rows-[0fr] lg:z-0 [transition:grid-template-rows_500ms_cubic-bezier(0.22,1,0.36,1),visibility_0s_linear_800ms] motion-reduce:[transition:none]";

interface Swatch {
  /** The paint colour. Used for the panel, the row chip and the glow. */
  base: string;
}

const SWATCHES: Swatch[] = [
  { base: "#3B82E6" },
  { base: "#2F8F6B" },
  { base: "#7B4FD6" },
  { base: "#2A8C8C" },
  { base: "#E9773B" },
  { base: "#C2528B" },
];

/**
 * Painting facts for each service type, shown as small chips on the colour panel.
 * Separate facts with "·". To override one, add a `detail: "..."` string to a service
 * in content.json.
 */
const SERVICE_DETAIL: Record<string, string> = {
  interior: "2–5 days · Low-VOC paints",
  exterior: "3–7 days · Weather-resistant finish",
  commercial: "After-hours scheduling",
  cabinet: "4–6 days · Durable enamel finish",
  color: "On-site swatch testing",
  texture: "1–3 days · Plaster & limewash",
};

function IconSvg({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6">
      {children}
    </svg>
  );
}

function InteriorIcon() {
  return (
    <IconSvg>
      <rect x="4" y="4" width="13" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M17 6.5h2.2a1.3 1.3 0 0 1 1.3 1.3v2.4a1.3 1.3 0 0 1-1.3 1.3H11.8a1.3 1.3 0 0 0-1.3 1.3V15"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <rect x="8.5" y="15" width="4" height="5.5" rx="1.2" stroke="currentColor" strokeWidth="1.6" />
    </IconSvg>
  );
}

function ExteriorIcon() {
  return (
    <IconSvg>
      <path
        d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-9.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 21v-6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </IconSvg>
  );
}

function CommercialIcon() {
  return (
    <IconSvg>
      <path
        d="M4 21V5a1.5 1.5 0 0 1 1.5-1.5h7A1.5 1.5 0 0 1 14 5v16M14 9.5h4.5A1.5 1.5 0 0 1 20 11v10M2.5 21h19"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.5 7.5h3M7.5 11.5h3M7.5 15.5h3M16.5 13.5h1M16.5 17h1"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </IconSvg>
  );
}

function CabinetIcon() {
  return (
    <IconSvg>
      <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M12 4v16M9 10.5v3M15 10.5v3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </IconSvg>
  );
}

function ColorIcon() {
  return (
    <IconSvg>
      <path
        d="M7 4h6a1.5 1.5 0 0 1 1.5 1.5v13A2.5 2.5 0 0 1 12 21H7a1.5 1.5 0 0 1-1.5-1.5v-14A1.5 1.5 0 0 1 7 4Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M14.5 7.5 18.8 10a1.5 1.5 0 0 1 .5 2l-4.8 8.2M5.5 10h9M5.5 15h9"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9.5" cy="18" r="1" fill="currentColor" />
    </IconSvg>
  );
}

function TextureIcon() {
  return (
    <IconSvg>
      <path
        d="m12 3 1.7 4.8L18.5 9.5l-4.8 1.7L12 16l-1.7-4.8L5.5 9.5l4.8-1.7L12 3Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 19.5c2.5-1.5 5-1.5 7.5 0s5 1.5 7.5 0"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </IconSvg>
  );
}

const SERVICE_ICONS: Record<string, () => ReactNode> = {
  interior: InteriorIcon,
  exterior: ExteriorIcon,
  commercial: CommercialIcon,
  cabinet: CabinetIcon,
  color: ColorIcon,
  texture: TextureIcon,
};

function Chevron({ direction = "right" }: { direction?: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
    >
      <path d={direction === "left" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
    </svg>
  );
}

/**
 * A wall being rolled in the service colour. The last stripe and the roller
 * travel up together when the panel opens.
 */
function PaintedWall({ color, id, open }: { color: string; id: string; open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 560 260"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
    >
      <defs>
        {/* Roughens the edges so they read as wet paint. */}
        <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.09 0.035" numOctaves="3" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="16" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>

      <g fill={color} filter={`url(#${id})`}>
        <path d="M-30-30H196V290H-30Z" />
        <rect x="186" y="-30" width="94" height="320" />
        <rect x="270" y="34" width="86" height="260" rx="8" />
      </g>

      {/* Soft seams between roller passes */}
      <path d="M96-10V270M188-10V270M274 40V270" stroke="#fff" strokeOpacity="0.14" strokeWidth="5" />

      <g
        className={`motion-reduce:[transform:none] motion-reduce:[transition:none] ${
          open
            ? "[transform:translateY(0px)] [transition:transform_1100ms_cubic-bezier(0.22,1,0.36,1)_350ms]"
            : "[transform:translateY(120px)] [transition:transform_0s_linear_800ms]"
        }`}
      >
        <rect x="346" y="92" width="86" height="300" fill={color} filter={`url(#${id})`} />

        {/* Paint roller */}
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M438 86H456V120L389 138V164" stroke="#14173F" strokeWidth="6" />
          <path d="M389 164V230" stroke="#14173F" strokeWidth="16" />
          <rect x="336" y="68" width="104" height="36" rx="14" fill={color} />
          <rect x="336" y="68" width="104" height="36" rx="14" fill="#000" fillOpacity="0.14" />
          <path d="M350 77H426" stroke="#fff" strokeOpacity="0.5" strokeWidth="5" />
        </g>
      </g>
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3.5 w-3.5 shrink-0"
    >
      <path d="m3 8.5 3.2 3L13 4.5" />
    </svg>
  );
}

/** Flips to `true` once the element scrolls into view, and stays there. */
function useReveal<T extends Element>(threshold: number) {
  const ref = useRef<T>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      const timer = setTimeout(() => setRevealed(true), 0);
      return () => clearTimeout(timer);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, revealed] as const;
}

export default function Services({
  data = defaultServicesData,
}: {
  data?: ServicesVariantData;
}) {
  const count = data.items.length;
  const featuredIndex = data.items.findIndex((item) => item.featured);
  const startIndex =
    featuredIndex >= 0 ? featuredIndex : Math.min(2, Math.max(count - 1, 0));

  const [sectionRef, revealed] = useReveal<HTMLElement>(0.12);
  const [active, setActive] = useState<number | null>(startIndex);
  const [interacted, setInteracted] = useState(false);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();
  const headingId = `${baseId}-heading`;

  if (count === 0) return null;

  const select = (index: number) => {
    if (index === active) {
      if (typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches) {
        return;
      }
      setInteracted(true);
      setActive(null);
      return;
    }
    setInteracted(true);
    setActive(index);
  };

  const onRowKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const targets: Record<string, number> = {
      ArrowDown: index + 1,
      ArrowUp: index - 1,
      Home: 0,
      End: count - 1,
    };
    if (!(event.key in targets)) return;
    event.preventDefault();
    rowRefs.current[(targets[event.key] + count) % count]?.focus();
  };

  const reveal = (on: boolean, delay: number) => ({
    className: `${REVEAL} ${on ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"}`,
    style: { transitionDelay: on ? `${delay}ms` : "0ms" },
  });

  const header = reveal(revealed, 60);
  const list = reveal(revealed, 260);

  return (
    <section
      id="services"
      ref={sectionRef}
      aria-labelledby={headingId}
      className={`${figtree.className} relative w-full overflow-hidden bg-white antialiased`}
    >
      <div className="relative mx-auto max-w-[1280px] px-5 pt-8 pb-16 sm:px-8 sm:pt-12 sm:pb-20 lg:px-[clamp(40px,4.78vw,61px)] lg:py-28">
        {/* Header: heading on the left, intro on the right */}
        <div
          style={header.style}
          className={`grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:gap-16 ${header.className}`}
        >
          <div>
            <span className="inline-flex items-center gap-2.5 text-[14px] font-medium text-[#0166E4]">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#FFD938]" />
              {data.eyebrow}
            </span>

            <h2
              id={headingId}
              className="mt-4 max-w-[760px] text-balance text-[clamp(34px,4.4vw,56px)] leading-[1.05] font-medium tracking-[-0.03em] text-[#14173F]"
            >
              {data.headingPrefix}{" "}
              <span className="relative inline-block text-[#0166E4]">
                {data.headingHighlight}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 250 20"
                  preserveAspectRatio="none"
                  fill="none"
                  className={`pointer-events-none absolute top-[88%] left-[2%] h-[0.15em] w-[96%] transition-[clip-path] duration-700 ${EASE} motion-reduce:[clip-path:inset(0_0_0_0)] motion-reduce:transition-none ${
                    revealed
                      ? "[clip-path:inset(0_0_0_0)]"
                      : "[clip-path:inset(0_100%_0_0)]"
                  }`}
                  style={{ transitionDelay: revealed ? "500ms" : "0ms" }}
                >
                  <path
                    d="M2 17C60 8 150 2 242 3c8 0 9 8 1 8C160 9 80 13 4 20c-4 0-5-2-2-3Z"
                    fill="#FFD938"
                  />
                </svg>
              </span>{" "}
              {data.headingSuffix}
            </h2>
          </div>

          <p className="max-w-[460px] text-[16px] leading-[1.65] text-[#5A6478] sm:text-[17px] lg:justify-self-end lg:pb-2">
            {data.description}
          </p>
        </div>

        {/*
          Services: a list on the left, one large colour panel on the right.
          Below `lg` it becomes an accordion and each panel opens under its own row.
        */}
        <div
          style={{ ...list.style, "--rows": `repeat(${count}, auto) 1fr` } as CSSProperties}
          className={`mt-12 grid gap-2.5 lg:mt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-x-10 lg:gap-y-2 lg:[grid-template-rows:var(--rows)] ${list.className}`}
        >
          {data.items.map((service, index) => {
            const swatch = SWATCHES[index % SWATCHES.length];
            const Icon = SERVICE_ICONS[service.icon] ?? InteriorIcon;
            const media = service as typeof service & {
              image?: string;
              imageAlt?: string;
              detail?: string;
            };
            const detail = media.detail ?? SERVICE_DETAIL[service.icon];
            const facts = detail
              ? detail.split("·").map((fact) => fact.trim()).filter(Boolean)
              : [];
            const isActive = active === index;
            const isDesktopFallback = active === null && index === startIndex;
            const open = (isActive || isDesktopFallback) && revealed;
            const rowId = `${baseId}-row-${index}`;
            const panelId = `${baseId}-panel-${index}`;

            return (
              <div
                key={`${service.title}-${index}`}
                className={`rounded-[22px] transition-[background-color,box-shadow] duration-500 motion-reduce:transition-none lg:contents ${
                  isActive
                    ? "bg-white shadow-[0_18px_40px_-26px_rgba(20,30,60,0.45)]"
                    : "bg-white/55"
                }`}
              >
                <button
                  ref={(node) => {
                    rowRefs.current[index] = node;
                  }}
                  id={rowId}
                  type="button"
                  aria-expanded={isActive}
                  aria-controls={panelId}
                  onClick={() => select(index)}
                  onKeyDown={(event) => onRowKeyDown(event, index)}
                  className={`flex min-h-[72px] w-full cursor-pointer items-center gap-4 rounded-[22px] px-4 py-3 text-left transition-[background-color,box-shadow] duration-300 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0166E4] lg:col-start-1 ${
                    isActive
                      ? "lg:bg-white lg:shadow-[0_18px_40px_-26px_rgba(20,30,60,0.45)]"
                      : `${HOVER}:hover:bg-white/70`
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] text-white"
                    style={{ backgroundColor: swatch.base }}
                  >
                    <Icon />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-[19px] leading-tight font-medium tracking-[-0.01em] text-[#14173F] sm:text-[21px]">
                      {service.title}
                    </span>
                    <span className="mt-0.5 block truncate text-[14px] text-[#5A6478]">
                      {service.tag}
                    </span>
                  </span>

                  <span
                    aria-hidden="true"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-[rotate,background-color,color] duration-300 motion-reduce:transition-none ${
                      isActive
                        ? "rotate-90 bg-[#14173F] text-white lg:rotate-0"
                        : "text-[#14173F]/50"
                    }`}
                  >
                    <Chevron />
                  </span>
                </button>

                <div
                  id={panelId}
                  role="group"
                  aria-labelledby={rowId}
                  style={{ gridRow: "1 / -1" }}
                  className={`grid lg:col-start-2 lg:grid-rows-[1fr] ${
                    isActive
                      ? PANEL_ON
                      : isDesktopFallback
                        ? `${PANEL_OFF} lg:grid-rows-[1fr]`
                        : PANEL_OFF
                  }`}
                >
                  <div className="min-h-0 overflow-hidden lg:h-full lg:overflow-visible">
                    <div className="px-2 pb-2 lg:h-full lg:p-0">
                      <article
                        className={`relative flex flex-col overflow-hidden rounded-[22px] border border-[#14173F]/10 bg-white p-2 lg:h-full lg:rounded-[28px] lg:p-2.5 ${
                          open ? WIPE_ON : WIPE_OFF
                        }`}
                        style={open && !interacted ? { transitionDelay: "450ms" } : undefined}
                      >
                        {/* Visual: your photo if the service has one, otherwise a painted wall */}
                        <div
                          className="relative min-h-[170px] flex-1 overflow-hidden rounded-[16px] lg:min-h-[220px] lg:rounded-[20px]"
                          style={{ backgroundColor: `color-mix(in srgb, ${swatch.base} 14%, white)` }}
                        >
                          {media.image ? (
                            <Image
                              src={media.image}
                              alt={media.imageAlt ?? ""}
                              fill
                              sizes="(max-width: 1024px) 90vw, 560px"
                              className="object-cover"
                            />
                          ) : (
                            <PaintedWall color={swatch.base} id={`${panelId}-rough`} open={open} />
                          )}

                          <span
                            aria-hidden="true"
                            className="absolute top-3 left-3 hidden h-12 w-12 items-center justify-center rounded-[14px] bg-white shadow-[0_10px_22px_-10px_rgba(20,30,60,0.5)] lg:top-4 lg:left-4 lg:flex"
                            style={{ color: swatch.base }}
                          >
                            <Icon />
                          </span>
                        </div>

                        {/* Details: what it is, key facts and what to do next */}
                        <div className="px-3 pt-4 pb-2 lg:px-5 lg:pt-5 lg:pb-3">
                          <h3 className="hidden text-[clamp(24px,2.3vw,30px)] leading-[1.1] font-medium tracking-[-0.02em] text-[#14173F] lg:block">
                            {service.title}
                          </h3>
                          <p className="text-[15.5px] leading-[1.6] text-[#5A6478] lg:mt-2 lg:max-w-[52ch]">
                            {service.description}
                          </p>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#14173F]/10 pt-4">
                            {facts.length > 0 && (
                              <ul className="flex flex-col gap-1.5">
                                {facts.map((fact) => (
                                  <li
                                    key={fact}
                                    className="flex items-center gap-2 text-[14px] font-medium text-[#14173F]"
                                  >
                                    <span
                                      className="flex h-5 w-5 items-center justify-center rounded-full text-white"
                                      style={{ backgroundColor: swatch.base }}
                                    >
                                      <CheckIcon />
                                    </span>
                                    {fact}
                                  </li>
                                ))}
                              </ul>
                            )}

                            <Link
                              href={service.href}
                              aria-label={`${QUOTE_LABEL}: ${service.title}`}
                              className={`group/link inline-flex min-h-[48px] w-full items-center justify-between gap-3 sm:ml-auto sm:w-auto rounded-full bg-[#FFD938] pr-2 pl-6 text-[15px] font-medium text-[#14173F] transition-[background-color,scale] duration-300 ${EASE} motion-reduce:transition-none active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0166E4] ${HOVER}:hover:bg-[#FFE460]`}
                            >
                              <span>{QUOTE_LABEL}</span>
                              <span
                                className={`flex h-8 w-8 items-center justify-center rounded-full bg-[#14173F] text-white transition-transform duration-300 ${EASE} motion-reduce:transition-none ${HOVER}:group-hover/link:translate-x-0.5`}
                              >
                                <Chevron />
                              </span>
                            </Link>
                          </div>
                        </div>
                      </article>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}