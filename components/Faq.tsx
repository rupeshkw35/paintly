"use client";

import Link from "next/link";
import { Inter, Poppins } from "next/font/google";
import { useEffect, useId, useRef, useState } from "react";
import rawContent from "@/data/content.json";
import type { ContentData, FAQVariantData } from "@/data/type";

const content: ContentData = rawContent;
const defaultFaqData = content.Paintly.sections.FAQ.variants.PaintlyFAQ1;

const inter = Inter({ subsets: ["latin"], weight: ["400", "500"], display: "swap" });
const poppins = Poppins({ subsets: ["latin"], weight: ["600"], style: ["normal", "italic"], display: "swap" });

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";
const REVEAL = `transition-[opacity,translate] duration-800 ${EASE} motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none`;

function PlusIcon({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      className={`h-5 w-5 transition-transform duration-500 ${EASE} motion-reduce:transition-none ${open ? "rotate-45" : "rotate-0"}`}
    >
      <path d="M10 4v12M4 10h12" />
    </svg>
  );
}

export default function FAQ({ data = defaultFaqData }: { data?: FAQVariantData }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [openId, setOpenId] = useState<string | null>(data.items[0]?.id ?? null);
  const baseId = useId();
  const headingId = `${baseId}-heading`;

  const reveal = (delay: number) => ({
    className: `${REVEAL} ${inView ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`,
    style: { transitionDelay: inView ? `${delay}ms` : "0ms" },
  });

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

  const heading = reveal(0);
  const support = reveal(220);

  return (
    <section
      id="faq"
      ref={sectionRef}
      aria-labelledby={headingId}
      className={`${inter.className} relative w-full overflow-hidden bg-[linear-gradient(160deg,#0157C3,#0166DD)] py-18 antialiased`}
    >
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-16">
          <div className="min-w-0">
            <div className={heading.className} style={heading.style}>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-[14px] font-medium text-white">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#FFD938]" />
                {data.eyebrow}
              </span>
              <h2
                id={headingId}
                className={`${poppins.className} mt-5 text-[clamp(32px,5vw,52px)] leading-[1.1] tracking-[-0.02em] text-white`}
              >
                {data.headingPrefix}{" "}
                <span className="relative inline-block text-[#FFD93D] italic">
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
              <p className="mt-5 max-w-[460px] text-[16px] leading-[1.6] text-white/85 sm:text-[17px]">{data.description}</p>
            </div>

            <div
              className={`relative mt-10 hidden overflow-hidden rounded-[28px] bg-white p-8 text-[#14173F] shadow-[0_24px_60px_rgba(0,30,90,0.28)] lg:block ${support.className}`}
              style={support.style}
            >
              <div aria-hidden="true" className="absolute -top-16 -right-16 h-48 w-48 rounded-full bg-[#0166DD]/5" />
              <div aria-hidden="true" className="absolute -bottom-20 -left-12 h-44 w-44 rounded-full bg-[#FFD938]/20" />
              <div className="relative">
                <h3 className={`${poppins.className} text-[24px] leading-[1.25]`}>{data.supportTitle}</h3>
                <p className="mt-3 max-w-[340px] text-[15px] leading-[1.6] text-slate-600">{data.supportDescription}</p>
                <Link
                  href={data.supportButtonHref}
                  className={`group mt-6 inline-flex h-14 items-center gap-5 rounded-full bg-[#FFD938] px-7 text-[15px] font-medium text-[#14173F] shadow-[0_10px_24px_rgba(0,42,115,0.2)] transition-[translate,background-color,box-shadow] duration-300 ${EASE} hover:-translate-y-0.5 hover:bg-[#FFE460] hover:shadow-[0_14px_30px_rgba(0,42,115,0.28)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0266E6] motion-reduce:transition-none`}
                >
                  <span className="whitespace-nowrap">{data.supportButton}</span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`h-[16px] w-[18px] shrink-0 transition-transform duration-300 ${EASE} group-hover:translate-x-1`}
                  >
                    <path d="M2 9h16M11 2l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>

          <ul className="flex min-w-0 flex-col gap-4">
            {data.items.map((item, index) => {
              const open = openId === item.id;
              const row = reveal(160 + index * 80);
              const buttonId = `${baseId}-${item.id}-button`;
              const panelId = `${baseId}-${item.id}-panel`;

              return (
                <li key={item.id} className={row.className} style={row.style}>
                  <div
                    className={`rounded-[24px] border-2 bg-white transition-[border-color,box-shadow] duration-500 ${EASE} motion-reduce:transition-none ${
                      open
                        ? "border-[#FFD938] shadow-[0_20px_44px_rgba(0,30,90,0.28)]"
                        : "border-transparent hover:border-[#FFD938]/70"
                    }`}
                  >
                    <h3>
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={open}
                        aria-controls={panelId}
                        onClick={() => setOpenId(open ? null : item.id)}
                        className="group flex w-full cursor-pointer items-center justify-between gap-5 rounded-[24px] px-6 py-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#0266E6] sm:px-7 sm:py-6"
                      >
                        <span className="text-[17px] leading-[1.45] font-medium text-[#14173F] sm:text-[18px]">{item.question}</span>
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-[background-color,color] duration-300 motion-reduce:transition-none ${
                            open ? "bg-[#0266E6] text-white" : "bg-[#EAF3FF] text-[#0266E6] group-hover:bg-[#D9E9FF]"
                          }`}
                        >
                          <PlusIcon open={open} />
                        </span>
                      </button>
                    </h3>

                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className={`grid transition-[grid-template-rows] duration-500 ${EASE} motion-reduce:transition-none ${
                        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p
                          className={`px-6 pb-6 text-[16px] leading-[1.7] text-slate-600 transition-[opacity,translate] duration-500 ${EASE} motion-reduce:transition-none sm:px-7 sm:pb-7 ${
                            open ? "translate-y-0 opacity-100 delay-100" : "-translate-y-1 opacity-0"
                          }`}
                        >
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div
            className={`relative overflow-hidden rounded-[28px] bg-white p-7 text-[#14173F] shadow-[0_24px_60px_rgba(0,30,90,0.28)] sm:p-8 lg:hidden ${support.className}`}
            style={support.style}
          >
            <div aria-hidden="true" className="absolute -top-16 -right-16 h-48 w-48 rounded-full bg-[#0166DD]/5" />
            <div className="relative">
              <h3 className={`${poppins.className} text-[22px] leading-[1.25] sm:text-[24px]`}>{data.supportTitle}</h3>
              <p className="mt-3 text-[15px] leading-[1.6] text-slate-600">{data.supportDescription}</p>
              <Link
                href={data.supportButtonHref}
                className={`mt-6 inline-flex h-14 items-center rounded-full bg-[#FFD938] px-7 text-[15px] font-medium text-[#14173F] shadow-[0_10px_24px_rgba(0,42,115,0.2)] transition-[translate,background-color] duration-300 ${EASE} hover:-translate-y-0.5 hover:bg-[#FFE460] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0266E6] motion-reduce:transition-none`}
              >
                {data.supportButton}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}