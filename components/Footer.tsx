"use client";

import Image from "next/image";
import Link from "next/link";
import { Inter, Poppins } from "next/font/google";
import type { MouseEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import rawContent from "@/data/content.json";
import type { ContentData, FooterVariantData } from "@/data/type";

const content: ContentData = rawContent;
const defaultFooterData = content.Paintly.sections.Footer.variants.PaintlyFooter1;

const inter = Inter({ subsets: ["latin"], weight: ["400", "500"], display: "swap" });
const poppins = Poppins({ subsets: ["latin"], weight: ["600"], display: "swap" });

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";
const REVEAL = `transition-[opacity,translate] duration-800 ${EASE} motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none`;
const HOVER = "[@media(hover:hover)]";

function LineIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[18px] w-[18px]"
    >
      {children}
    </svg>
  );
}

function PhoneIcon() {
  return (
    <LineIcon>
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />
    </LineIcon>
  );
}

function MailIcon() {
  return (
    <LineIcon>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </LineIcon>
  );
}

function PinIcon() {
  return (
    <LineIcon>
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </LineIcon>
  );
}

function ClockIcon() {
  return (
    <LineIcon>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </LineIcon>
  );
}

function InstagramIcon() {
  return (
    <LineIcon>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37Z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </LineIcon>
  );
}

function FacebookIcon() {
  return (
    <LineIcon>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </LineIcon>
  );
}

function YoutubeIcon() {
  return (
    <LineIcon>
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3v6Z" />
    </LineIcon>
  );
}

function PinterestIcon() {
  return (
    <LineIcon>
      <circle cx="12" cy="12" r="10" />
      <path d="M8 20l4-9" />
      <path d="M10.7 14c.4 1.2 1.4 2 2.8 2 2.4 0 4-2.1 4-4.7C17.5 8.5 15.2 6.5 12 6.5c-3.5 0-5.5 2.4-5.5 5 0 1.3.6 2.5 1.5 3" />
    </LineIcon>
  );
}

const CONTACT_ICONS: Record<string, () => ReactNode> = {
  phone: PhoneIcon,
  mail: MailIcon,
  pin: PinIcon,
  clock: ClockIcon,
};

const SOCIAL_ICONS: Record<string, () => ReactNode> = {
  instagram: InstagramIcon,
  facebook: FacebookIcon,
  youtube: YoutubeIcon,
  pinterest: PinterestIcon,
};

const COLUMN_SPANS = ["lg:col-span-2", "lg:col-span-3"];

/** "/gallery", "#gallery" and "/#gallery" all point to id="gallery". "/" means the top. */
function getSectionId(href: string, pathname: string): string | null {
  if (!href.startsWith("/") && !href.startsWith("#")) return null;
  const [path, hash] = href.split("#");
  if (hash) return path === "" || path === "/" || path === pathname ? hash : null;
  return path.slice(1);
}

// Scrolls to the section if it is on this page. Otherwise the link opens as usual.
function handleSectionClick(event: MouseEvent<HTMLAnchorElement>, href: string) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const { pathname } = window.location;
  const id = getSectionId(href, pathname);
  if (id === null) return;
  const section = id ? document.getElementById(id) : null;
  if (id ? !section : pathname !== "/") return;

  event.preventDefault();

  let top = 0;
  if (section) {
    // Leave room for the fixed header.
    const headerHeight = document.querySelector<HTMLElement>("header")?.offsetHeight ?? 0;
    const padding = parseFloat(getComputedStyle(section).paddingTop) || 0;
    top = section.getBoundingClientRect().top + window.scrollY - Math.max(0, headerHeight - padding);
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.history.replaceState(null, "", id ? `#${id}` : pathname);
  window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
}

export default function Footer({
  data = defaultFooterData,
}: {
  data?: FooterVariantData;
}) {
  const [revealed, setRevealed] = useState(false);
  const footerRef = useRef<HTMLElement>(null);

  const reveal = (delay: number) => ({
    className: `${REVEAL} ${revealed ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"}`,
    style: { transitionDelay: revealed ? `${delay}ms` : "0ms" },
  });

  useEffect(() => {
    const node = footerRef.current;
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
      { threshold: 0.12 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const scrollToTop = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  const brandBlock = reveal(250);
  const contactBlock = reveal(400 + data.columns.length * 150);
  const bottomBlock = reveal(400 + (data.columns.length + 1) * 150);

  return (
    // Outer wrapper adds the left/right/bottom spacing so the footer floats as a box
    <footer
      ref={footerRef}
      aria-label="Footer"
      className={`${inter.className} relative w-full overflow-clip px-3 pt-3 antialiased sm:px-5 sm:pt-5 lg:px-8 lg:pt-8`}
    >
      {/* The box */}
      <div
        className={`${REVEAL} ${revealed ? "translate-y-0 opacity-100" : "translate-y-16 opacity-0"} relative mx-auto w-full max-w-[1440px] overflow-hidden rounded-t-[28px] bg-[linear-gradient(180deg,#0166DD_0%,#0157C3_52%,#06388C_100%)] text-white shadow-[0_30px_70px_-30px_rgba(1,45,120,0.55)] ring-1 ring-white/10 sm:rounded-t-[40px]`}
      >
        <div
          aria-hidden="true"
          className="pf-drift-a pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#3998FB]/40 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pf-drift-b pointer-events-none absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-[#FFD938]/12 blur-3xl"
        />

        <div className="relative mx-auto max-w-[1280px] px-6 pt-14 pb-7 sm:px-10 sm:pt-18 sm:pb-8 lg:px-[clamp(40px,5vw,72px)]">
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 min-[360px]:grid-cols-2 lg:grid-cols-12 lg:gap-10">
            <div
              style={brandBlock.style}
              className={`min-[360px]:col-span-2 lg:col-span-4 ${brandBlock.className}`}
            >
              <Link
                href={data.logoHref}
                onClick={(event) => handleSectionClick(event, data.logoHref)}
                aria-label={data.logoAlt}
                className="inline-flex focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <Image
                  src={data.logo}
                  alt={data.logoAlt}
                  width={160}
                  height={48}
                  className="h-22 w-auto object-contain"
                />
              </Link>

              <p className={`${poppins.className} mt-5 text-[19px] leading-[1.3] text-white`}>
                {data.tagline}
              </p>
              <p className="mt-3 max-w-[340px] text-balance text-[15px] leading-[1.65] text-white/80">
                {data.description}
              </p>

              <p className="mt-7 text-[13px] font-medium text-white/70">{data.socialTitle}</p>
              <ul className="mt-3 flex flex-wrap items-center gap-3">
                {data.social.map((item) => {
                  const Icon = SOCIAL_ICONS[item.icon] ?? InstagramIcon;

                  return (
                    <li key={item.name}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={item.name}
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition-[translate,scale,background-color,color] duration-300 ${EASE} motion-reduce:transition-none active:scale-95 active:bg-[#FFD938] active:text-[#14173F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${HOVER}:hover:-translate-y-0.5 ${HOVER}:hover:bg-[#FFD938] ${HOVER}:hover:text-[#14173F]`}
                      >
                        <Icon />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>

            {data.columns.map((column, index) => {
              const columnReveal = reveal(400 + index * 150);

              return (
                <nav
                  key={column.title}
                  aria-label={column.title}
                  style={columnReveal.style}
                  className={`group/col ${COLUMN_SPANS[index] ?? "lg:col-span-2"} ${columnReveal.className}`}
                >
                  <h3 className={`${poppins.className} text-[16px] text-white`}>
                    {column.title}
                  </h3>
                  <span
                    aria-hidden="true"
                    className={`mt-2.5 block h-[2px] w-6 bg-[#FFD938] transition-[width] duration-500 ${EASE} motion-reduce:transition-none ${HOVER}:group-hover/col:w-10`}
                  />
                  <ul className="mt-4">
                    {column.links.map((link) => (
                      <li key={link.name}>
                        <Link
                          href={link.href}
                          onClick={(event) => handleSectionClick(event, link.href)}
                          className="group/link inline-flex min-h-[44px] items-center text-[15px] text-white/80 transition-colors duration-300 focus-visible:text-white focus-visible:outline-none lg:min-h-[36px]"
                        >
                          <span
                            className={`relative transition-transform duration-300 ${EASE} motion-reduce:transition-none ${HOVER}:group-hover/link:translate-x-1`}
                          >
                            <span className={`${HOVER}:group-hover/link:text-white`}>{link.name}</span>
                            <span
                              aria-hidden="true"
                              className={`absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-[#FFD938] transition-transform duration-500 ${EASE} motion-reduce:transition-none group-focus-visible/link:scale-x-100 group-active/link:scale-x-100 ${HOVER}:group-hover/link:scale-x-100`}
                            />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              );
            })}

            <div
              style={contactBlock.style}
              className={`min-[360px]:col-span-2 lg:col-span-3 ${contactBlock.className}`}
            >
              <h3 className={`${poppins.className} text-[16px] text-white`}>
                {data.contactTitle}
              </h3>
              <span aria-hidden="true" className="mt-2.5 block h-[2px] w-6 bg-[#FFD938]" />

              <ul className="mt-5 space-y-4">
                {data.contact.map((item) => {
                  const Icon = CONTACT_ICONS[item.icon] ?? PinIcon;
                  const body = (
                    <>
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition-[background-color,color,scale] duration-300 ${EASE} motion-reduce:transition-none ${HOVER}:group-hover/item:scale-105 ${HOVER}:group-hover/item:bg-[#FFD938] ${HOVER}:group-hover/item:text-[#14173F] group-active/item:bg-[#FFD938] group-active/item:text-[#14173F]`}
                      >
                        <Icon />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[12.5px] text-white/60">{item.label}</span>
                        <span className="mt-0.5 block text-[15px] leading-[1.4] text-white/95">
                          {item.value}
                        </span>
                      </span>
                    </>
                  );

                  return (
                    <li key={item.label}>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="group/item flex items-center gap-3.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                        >
                          {body}
                        </a>
                      ) : (
                        <div className="group/item flex items-center gap-3.5">{body}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div
            style={bottomBlock.style}
            className={`mt-14 flex flex-col gap-5 border-t border-white/15 pt-6 sm:flex-row sm:items-center sm:justify-between ${bottomBlock.className}`}
          >
            <p className="text-[13.5px] text-white/70">
              {data.bottomBar.copyright}
              {data.bottomBar.poweredBy ? (
                <>
                  {" "}
                  {data.bottomBar.poweredBy.prefix}{" "}
                  <a
                    href={data.bottomBar.poweredBy.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`font-medium text-white/90 underline decoration-white/35 underline-offset-4 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${HOVER}:hover:text-[#FFD938] ${HOVER}:hover:decoration-[#FFD938]`}
                  >
                    {data.bottomBar.poweredBy.name}
                  </a>
                </>
              ) : null}
            </p>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
              {data.bottomBar.links
                .filter((link) => Boolean(link.name && link.href))
                .map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`inline-flex min-h-[44px] items-center text-[13.5px] text-white/70 transition-colors duration-300 focus-visible:text-white focus-visible:outline-none ${HOVER}:hover:text-white`}
                  >
                    {link.name}
                  </Link>
                ))}

              <button
                type="button"
                onClick={scrollToTop}
                className="group inline-flex cursor-pointer items-center gap-3 text-[13.5px] font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <span className={`transition-colors duration-300 ${HOVER}:group-hover:text-[#FFE042]`}>
                  {data.bottomBar.backToTopLabel}
                </span>
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#0466E4] shadow-[0_8px_22px_rgba(0,38,110,0.28)] transition-[translate,scale] duration-300 ${EASE} motion-reduce:transition-none group-active:scale-95 ${HOVER}:group-hover:-translate-y-0.5`}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <path d="M12 19V5M5 12l7-7 7 7" />
                  </svg>
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          html { scroll-behavior: smooth; }
        }
        @keyframes pf-drift-a {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(40px, 26px, 0); }
        }
        @keyframes pf-drift-b {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(-36px, -22px, 0); }
        }
        .pf-drift-a { animation: pf-drift-a 22s ease-in-out infinite; }
        .pf-drift-b { animation: pf-drift-b 26s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .pf-drift-a, .pf-drift-b { animation: none; }
        }
      `}</style>
    </footer>
  );
}