"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Inter } from "next/font/google";
import type { MouseEvent } from "react";
import { Suspense, useEffect, useId, useRef, useState } from "react";
import rawContent from "@/data/content.json";
import type { ContentData, HeaderVariantData, NavLink } from "@/data/type";

const content: ContentData = rawContent;
const defaultHeaderData = content.Paintly.sections.Header.variants.PaintlyHeader1;

const inter = Inter({ subsets: ["latin"], weight: ["500"], display: "swap" });

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";

function getActiveIndex(links: NavLink[], pathname: string | null): number {
  const exact = links.findIndex((link) => link.href === pathname);
  if (exact >= 0) return exact;
  if (pathname && pathname !== "/") return -1;
  return Math.max(links.findIndex((link) => link.active), 0);
}

/** "/gallery", "#gallery" and "/#gallery" all point to id="gallery". "/" means the top. */
function getSectionId(href: string, pathname: string | null): string | null {
  if (!href.startsWith("/") && !href.startsWith("#")) return null;
  const [path, hash] = href.split("#");
  if (hash) return path === "" || path === "/" || path === pathname ? hash : null;
  return path.slice(1);
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 18 19" fill="currentColor" className={className}>
      <rect x="3.5" y="0" width="2.4" height="4" rx="1" />
      <rect x="12.1" y="0" width="2.4" height="4" rx="1" />
      <path
        fillRule="evenodd"
        d="M2.5 2h13A2.5 2.5 0 0 1 18 4.5v12a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 0 16.5v-12A2.5 2.5 0 0 1 2.5 2ZM2 6.5V8h14V6.5H2Zm2 4v2h2.5v-2H4Zm3.8 0v2h2.5v-2H7.8Zm3.7 0v2H14v-2h-2.5ZM4 14v2h2.5v-2H4Zm3.8 0v2h2.5v-2H7.8Z"
      />
    </svg>
  );
}

function NavbarContent({ data, pathname }: { data: HeaderVariantData; pathname: string | null }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [hoverRect, setHoverRect] = useState({ left: 0, width: 0 });
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [activeRect, setActiveRect] = useState<{ left: number; width: number } | null>(null);
  const [sectionIndex, setSectionIndex] = useState<number | null>(null);
  const menuId = useId();
  const activeIndex = sectionIndex ?? getActiveIndex(data.links, pathname);
  const indicatorVisible = hoverIndex !== null && hoverIndex !== activeIndex;
  const bar = `block h-0.5 w-5 rounded-full bg-white transition-[translate,rotate,opacity] duration-300 ${EASE} motion-reduce:transition-none`;

  const showHover = (index: number) => {
    const element = linkRefs.current[index];
    if (!element) return;
    setHoverRect({ left: element.offsetLeft, width: element.offsetWidth });
    setHoverIndex(index);
  };

  const hideHover = () => setHoverIndex(null);

  // Scrolls to the section if it is on this page. Otherwise the link opens as usual.
  const handleNavClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    setMenuOpen(false);
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const id = getSectionId(href, pathname);
    if (id === null) return;
    const section = id ? document.getElementById(id) : null;
    if (id ? !section : pathname !== "/") return;

    event.preventDefault();

    // Wait one frame so the mobile menu can release the scroll lock.
    window.requestAnimationFrame(() => {
      let top = 0;
      if (section) {
        const headerHeight = barRef.current?.offsetHeight ?? 0;
        const padding = parseFloat(getComputedStyle(section).paddingTop) || 0;
        top = section.getBoundingClientRect().top + window.scrollY - Math.max(0, headerHeight - padding);
      }

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.history.replaceState(null, "", id ? `#${id}` : window.location.pathname);
      window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
    });
  };

  const menuItem = (index: number) => ({
    className: `transition-[opacity,translate] duration-[400ms] ${EASE} motion-reduce:transition-none ${
      menuOpen ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0"
    }`,
    style: { transitionDelay: menuOpen ? `${70 + index * 45}ms` : "0ms" },
  });

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 18);

      // On the home page, highlight the link for the section in view.
      let current: number | null = null;
      let currentTop = -Infinity;
      if (pathname === "/") {
        for (let index = 0; index < data.links.length; index++) {
          const id = getSectionId(data.links[index].href, pathname);
          const element = id ? document.getElementById(id) : null;
          if (!element) continue;
          const top = element.getBoundingClientRect().top;
          if (top <= window.innerHeight * 0.4 && top > currentTop) {
            current = index;
            currentTop = top;
          }
        }
      }
      setSectionIndex(current);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [data.links, pathname]);

  // Measures the active tab so the blue highlight can slide to it.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const observer = new ResizeObserver(() => {
      const element = linkRefs.current[activeIndex];
      setActiveRect(element?.offsetWidth ? { left: element.offsetLeft, width: element.offsetWidth } : null);
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [activeIndex]);

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [menuOpen]);

  return (
    <header
      className={`${inter.className} fixed inset-x-0 top-0 z-40 font-medium antialiased [--u:calc(min(100vw,1440px)/1672)] transition-[opacity,translate] duration-700 ${EASE} motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
        mounted ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"
      }`}
    >
      <div
        aria-hidden="true"
        onClick={() => setMenuOpen(false)}
        className={`fixed inset-0 -z-10 bg-[#071836]/35 backdrop-blur-[2px] transition-opacity duration-300 motion-reduce:transition-none lg:hidden ${
          menuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-[linear-gradient(90deg,#015FCD,#1B81EC_55%,#3E9BF9)] shadow-[0_10px_30px_rgba(0,38,110,0.26)] transition-opacity duration-500 ${
          scrolled || menuOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      <div ref={barRef} className="relative mx-auto flex h-19 w-full max-w-[1440px] items-center justify-between gap-3 px-5 sm:px-8 lg:block lg:h-[calc(136*var(--u))] lg:px-0">
        <Link
          href="/"
          onClick={(event) => handleNavClick(event, "/")}
          className={`block w-[140px] shrink-0 origin-left transition-[scale] duration-[400ms] ${EASE} ${
            scrolled ? "scale-[0.92] hover:scale-[0.95]" : "scale-100 hover:scale-[1.03]"
          } focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none lg:absolute lg:top-[calc(29.7*var(--u))] lg:left-[calc(88.7*var(--u))] lg:w-[calc(208.7*var(--u))]`}
        >
          <Image src={data.logo} alt={data.logoAlt} width={626} height={246} loading="eager" className="h-auto w-full" />
        </Link>

        <nav
          aria-label="Main navigation"
          className="absolute top-[calc(40*var(--u))] left-1/2 hidden h-[calc(56*var(--u))] -translate-x-1/2 rounded-full bg-[linear-gradient(90deg,#E9F3FD,#F6FAFE_55%,#FDFEFF)] p-[calc(3*var(--u))] shadow-[inset_0_0_0_1px_#fff] lg:block"
        >
          <ul ref={listRef} className="relative flex h-full items-center" onMouseLeave={hideHover}>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-0 left-0 h-full rounded-full bg-[#DDEBFB] transition-[transform,width,opacity] duration-300 ${EASE} motion-reduce:transition-none ${
                indicatorVisible ? "opacity-100" : "opacity-0"
              }`}
              style={{ width: hoverRect.width, transform: `translateX(${hoverRect.left}px)` }}
            />

            {activeRect && activeIndex >= 0 ? (
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute top-0 left-0 h-full rounded-full bg-[#0166E4] transition-[transform,width] duration-500 ${EASE} motion-reduce:transition-none`}
                style={{ width: activeRect.width, transform: `translateX(${activeRect.left}px)` }}
              />
            ) : null}

            {data.links.map((link, index) => {
              const isActive = index === activeIndex;

              return (
                <li key={link.name} className="h-full">
                  <Link
                    ref={(element) => {
                      linkRefs.current[index] = element;
                    }}
                    href={link.href}
                    onClick={(event) => handleNavClick(event, link.href)}
                    aria-current={isActive ? "page" : undefined}
                    onMouseEnter={() => showHover(index)}
                    onFocus={() => showHover(index)}
                    onBlur={hideHover}
                    className={`relative flex h-full items-center rounded-full px-[calc(28*var(--u))] text-[calc(15.4*var(--u))] whitespace-nowrap transition-colors duration-300 ${EASE} focus-visible:outline-2 focus-visible:outline-[#0166E4] ${
                      isActive
                        ? `text-white ${activeRect ? "" : "bg-[#0166E4]"}`
                        : "text-[#14173F] hover:text-[#0166E4]"
                    }`}
                  >
                    {link.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-3 lg:contents">
          <Link
            href={data.buttonHref}
            onClick={(event) => handleNavClick(event, data.buttonHref)}
            className={`group hidden h-11 items-center justify-center gap-2 rounded-full border-[1.5px] border-white/85 px-5 text-[13px] whitespace-nowrap text-white transition-[background-color,color,translate] duration-300 ${EASE} hover:-translate-y-0.5 hover:bg-white hover:text-[#0460DF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none sm:inline-flex lg:absolute lg:top-[calc(41*var(--u))] lg:right-[calc(80*var(--u))] lg:h-[calc(55*var(--u))] lg:w-[calc(183*var(--u))] lg:gap-[calc(9*var(--u))] lg:px-0 lg:text-[calc(13.8*var(--u))]`}
          >
            <CalendarIcon
              className={`h-[15px] w-[14px] shrink-0 transition-transform duration-300 ${EASE} group-hover:-rotate-6 group-hover:scale-110 motion-reduce:transition-none lg:h-[calc(19*var(--u))] lg:w-[calc(18*var(--u))]`}
            />
            {data.button}
          </Link>

          <button
            ref={toggleRef}
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer flex-col items-center justify-center gap-[5px] rounded-full border border-white/80 bg-white/10 transition-colors duration-300 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:hidden"
          >
            <span className={`${bar} ${menuOpen ? "translate-y-[7px] rotate-45" : ""}`} />
            <span className={`${bar} ${menuOpen ? "opacity-0" : ""}`} />
            <span className={`${bar} ${menuOpen ? "-translate-y-[7px] -rotate-45" : ""}`} />
          </button>
        </div>
      </div>

      <div
        id={menuId}
        className={`absolute inset-x-0 top-full origin-top px-5 pt-2 transition-[opacity,translate,scale,visibility] duration-300 ${EASE} motion-reduce:transition-none lg:hidden ${
          menuOpen ? "visible translate-y-0 scale-100 opacity-100" : "invisible -translate-y-2 scale-[0.98] opacity-0"
        }`}
      >
        <div className="max-h-[calc(100dvh-100px)] overflow-y-auto rounded-2xl bg-[#F8FBFE] p-3 shadow-xl">
          <nav aria-label="Mobile navigation">
            <ul className="flex flex-col gap-1">
              {data.links.map((link, index) => {
                const item = menuItem(index);

                return (
                  <li key={link.name} className={item.className} style={item.style}>
                    <Link
                      href={link.href}
                      aria-current={index === activeIndex ? "page" : undefined}
                      onClick={(event) => handleNavClick(event, link.href)}
                      className={`flex min-h-11 items-center rounded-full px-5 text-[15px] transition-colors duration-300 ${
                        index === activeIndex ? "bg-[#0166E4] text-white" : "text-[#14173F] hover:bg-[#E6F1FC]"
                      }`}
                    >
                      {link.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div
            className={`${menuItem(data.links.length).className} sm:hidden`}
            style={menuItem(data.links.length).style}
          >
            <Link
              href={data.buttonHref}
              onClick={(event) => handleNavClick(event, data.buttonHref)}
              className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#0166E4] text-[15px] text-white"
            >
              <CalendarIcon className="h-4 w-4" />
              {data.button}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}

function NavbarLive({ data }: { data: HeaderVariantData }) {
  return <NavbarContent data={data} pathname={usePathname()} />;
}

export default function Navbar({ data = defaultHeaderData }: { data?: HeaderVariantData }) {
  return (
    <Suspense fallback={<NavbarContent data={data} pathname={null} />}>
      <NavbarLive data={data} />
    </Suspense>
  );
}