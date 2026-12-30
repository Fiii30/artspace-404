import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Moon, Sparkles, Sun } from "lucide-react";

const initial_crew = [
  {
    code: "01",
    initial: "Curly",
    style: "Character",
    image: "/assets/curly.png",
    accent: "#48ccf5",
  },
  {
    code: "02",
    initial: "Rex",
    style: "Throw Up",
    image: "/assets/rex.png",
    accent: "#4b7bff",
  },
  {
    code: "03",
    initial: "Nyuns",
    style: "Throw Up",
    image: "/assets/nyuns.png",
    accent: "#32c71a",
  },
  {
    code: "04",
    initial: "Pow",
    style: "Throw Up",
    image: "/assets/pow.png",
    accent: "#ff3e2d",
  },
  {
    code: "05",
    initial: "Yops",
    style: "Character",
    image: "/assets/yops.png",
    accent: "#f5be4f",
  },
  {
    code: "06",
    initial: "Pay",
    style: "Throw Up",
    image: "/assets/pay.png",
    accent: "#d373ff",
  },
];

const tags = ["Graffiti", "Software Dev", "Community"];

const archiveItems = [
  {
    title: "Arsip",
    text: "Karya jalanan bisa hilang kapan saja—dihapus, ditimpa, atau dibongkar. PGM menyimpan jejaknya.",
    accent: "#d373ff",
  },
  {
    title: "Konteks",
    text: "Setiap foto membawa lokasi dan tanggal pengambilan, supaya karya tetap bisa dilacak.",
    accent: "#48ccf5",
  },
  {
    title: "Terbuka",
    text: "Galeri dibuat ringan dan nyaman dibuka dari HP, tempat sebagian besar orang melihatnya.",
    accent: "#ff3b00",
  },
];

const marqueeItems = [
  "PGM CREW",
  "Curly",
  "Rex",
  "Nyuns",
  "Pow",
  "Yops",
  "Pay",
  "STREET ART × CODE",
];

export default function AboutPage() {
  // null = tampilkan logo utama PGM, number = tampilkan throw-up pendiri terpilih
  const [spotlightIndex, setSpotlightIndex] = useState(null);
  const [isDarkCanvas, setIsDarkCanvas] = useState(true);
  const activecrew =
    spotlightIndex !== null ? initial_crew[spotlightIndex] : null;

  return (
    <main className="overflow-x-clip">
      {/* 1. Night Wall Banner */}

      {/* 2. Split Identity Header */}
      <section className="border-b border-neutral-300 px-5 py-10 md:px-10 md:py-14">
        <div className="grid gap-8 md:grid-cols-12 md:items-center md:gap-0">
          <div className="md:col-span-5 md:pr-10">
            <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-neutral-500">
              About
            </p>

            <div className="mt-1 flex items-center gap-3 md:gap-5">
              <h1 className="font-outfit text-7xl font-black uppercase leading-[0.85] tracking-[-0.06em] sm:text-8xl lg:text-[7.5rem]">
                PGM
              </h1>
              <Link
                to="/gallery"
                aria-label="Buka Gallery"
                className="group flex h-12 w-12 shrink-0 items-center justify-center border border-black transition hover:bg-black hover:text-[#f4f2ee] md:h-14 md:w-14"
              >
                <ArrowUpRight className="h-6 w-6 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 md:h-7 md:w-7" />
              </Link>
            </div>
          </div>

          <div className="border-t border-neutral-300 pt-6 md:col-span-7 md:border-l md:border-t-0 md:pl-10 md:pt-0">
            <p className="font-outfit text-xl font-bold leading-snug tracking-tight text-black md:text-2xl lg:text-[1.75rem]">
              The Program Graffiti Machine (PGM) is a group of graffiti artists
              from a neighborhood in Jakarta, Indonesia.
            </p>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-600 md:text-base">
              Formed by street kids who share a common interest in software
              development and street art.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-500">
              <span>JKT / Tangsel</span>
              <span>6 Crew Members</span>
              <span className="text-[#ff3b00]">Active Archive</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. What We Do + Interactive Logo / Crew Spotlight */}
      <section className="px-5 py-10 md:px-10 md:py-16">
        <div className="grid gap-8 md:grid-cols-12 md:items-center md:gap-12">
          {/* Interactive Poster Card */}
          <div className="md:col-span-6">
            <div
              className={`relative overflow-hidden border-2 border-black shadow-[6px_6px_0_#111111] transition-colors duration-300 ${
                isDarkCanvas ? "bg-[#0d0d0d]" : "bg-[#f4f2ee]"
              }`}
            >
              <div
                className={`flex items-center justify-between border-b px-4 py-2.5 text-[10px] font-mono uppercase tracking-[0.2em] transition-colors duration-300 ${
                  isDarkCanvas
                    ? "border-neutral-800 text-neutral-400"
                    : "border-neutral-300 text-neutral-600"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <span
                    style={{
                      backgroundColor: activecrew?.accent ?? "#c9f400",
                    }}
                    className="h-2 w-2 rounded-full"
                  />
                  {activecrew
                    ? `crew_${activecrew.initial.toLowerCase()}.png`
                    : "pgm_crew.logo"}
                </span>

                <button
                  type="button"
                  role="switch"
                  aria-checked={!isDarkCanvas}
                  aria-label="Ubah background gelap atau terang"
                  onClick={() => setIsDarkCanvas((prev) => !prev)}
                  className={`inline-flex items-center gap-2 rounded-full border p-0.5 transition-colors duration-200 focus:outline-none ${
                    isDarkCanvas
                      ? "border-neutral-700 bg-neutral-900"
                      : "border-neutral-400 bg-neutral-200"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full transition-colors ${
                      isDarkCanvas
                        ? "bg-[#f4f2ee] text-black"
                        : "text-neutral-500"
                    }`}
                  >
                    <Moon className="h-3 w-3" />
                  </span>
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full transition-colors ${
                      !isDarkCanvas
                        ? "bg-black text-[#f4f2ee]"
                        : "text-neutral-500"
                    }`}
                  >
                    <Sun className="h-3 w-3" />
                  </span>
                </button>
              </div>

              <div
                className={`relative flex aspect-[4/3] items-center justify-center p-6 transition-colors duration-300 md:p-10 ${
                  isDarkCanvas ? "pgm-dot-grid" : "pgm-dot-grid-light"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-4 top-3 font-staatliches text-5xl tracking-wider transition-colors duration-300 md:text-6xl ${
                    isDarkCanvas ? "text-white/[0.06]" : "text-black/[0.07]"
                  }`}
                >
                  {activecrew ? activecrew.code : "PGM"}
                </span>

                <img
                  key={activecrew?.image ?? "/pgm.png"}
                  src={activecrew?.image ?? "/pgm.png"}
                  alt={
                    activecrew
                      ? `PGM Crew ${activecrew.initial}`
                      : "PGM Crew Logo"
                  }
                  className={`relative z-10 h-full w-full object-contain transition-all duration-300 ${
                    isDarkCanvas
                      ? "drop-shadow-[0_14px_24px_rgba(0,0,0,0.9)]"
                      : "drop-shadow-[0_10px_18px_rgba(0,0,0,0.2)]"
                  }`}
                />
              </div>

              {/* Mini switcher strip */}
              <div className="grid grid-cols-7 border-t border-neutral-800 bg-[#080808]">
                <button
                  type="button"
                  onClick={() => setSpotlightIndex(null)}
                  className={`flex min-h-[44px] items-center justify-center border-r border-neutral-800 p-1.5 text-[10px] font-mono font-bold uppercase transition ${
                    spotlightIndex === null
                      ? "bg-[#c9f400] text-black"
                      : "text-neutral-400 hover:bg-neutral-900 hover:text-white"
                  }`}
                >
                  PGM
                </button>

                {initial_crew.map((founder, index) => {
                  const isActive = spotlightIndex === index;

                  return (
                    <button
                      key={founder.initial}
                      type="button"
                      onClick={() => setSpotlightIndex(index)}
                      aria-label={`Tampilkan ${founder.initial}`}
                      style={
                        isActive
                          ? { boxShadow: `inset 0 -3px 0 ${founder.accent}` }
                          : undefined
                      }
                      className={`flex min-h-[44px] items-center justify-center border-r border-neutral-800 p-1 transition last:border-r-0 ${
                        isActive ? "bg-neutral-900" : "hover:bg-neutral-900/70"
                      }`}
                    >
                      <img
                        src={founder.image}
                        alt=""
                        className="h-7 w-7 object-contain"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Manifesto */}
          <div className="md:col-span-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-neutral-500">
              What We Do
            </p>

            <h2 className="mt-4 font-outfit text-4xl font-black uppercase leading-[0.98] tracking-tight sm:text-5xl lg:text-[3.4rem]">
              We combine
              <br />
              <span className="my-1 inline-block -rotate-1 bg-[#ff2e93] px-2.5 py-0.5 text-[#0a0a0a] shadow-[3px_3px_0_#111111]">
                street art
              </span>
              <br />
              and technology.
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-relaxed text-neutral-700 md:text-base">
              PGM adalah ruang kolaborasi untuk berkarya, bereksperimen, dan
              mengeksplorasi pertemuan antara budaya jalanan dan dunia digital.
              Setiap tembok punya umur—di sini arsipnya tetap hidup.
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex min-h-[38px] items-center border border-black bg-[#f4f2ee] px-4 font-mono text-[11px] uppercase tracking-[0.18em] text-black transition hover:-translate-y-0.5 hover:bg-black hover:text-[#f4f2ee] hover:shadow-[3px_3px_0_#ff2e93]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Accent Ticker Divider */}
      <div
        aria-hidden="true"
        className="overflow-hidden border-y-2 border-black bg-[#111111] py-2.5 text-[#f4f2ee]"
      >
        <div className="pgm-marquee-track font-mono text-[11px] uppercase tracking-[0.28em]">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-8 pr-8">
              {marqueeItems.map((item) => (
                <span
                  key={`${dup}-${item}`}
                  className="inline-flex items-center gap-8"
                >
                  <span>{item}</span>
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#ff2e93]" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section className="px-5 py-12 md:px-10 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-neutral-300 pb-4">
          <div className="flex items-center gap-3">
            <img
              src="/pgmicon.png"
              alt="PGM Icon"
              className="h-8 w-auto object-contain md:h-10"
            />
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-neutral-500">
                PGM Crew Collection
              </p>
              <h2 className="font-outfit text-xl font-black uppercase leading-tight tracking-tight md:text-2xl">
                Crew&apos; Initials
              </h2>
            </div>
          </div>

          <span className="border border-black px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em]">
            6 Variants
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 md:gap-4">
          {initial_crew.map((founder, index) => {
            const isSelected = spotlightIndex === index;

            return (
              <button
                key={founder.initial}
                type="button"
                onClick={() => setSpotlightIndex(index)}
                style={{
                  borderColor: isSelected ? founder.accent : "#0b0b0b",
                }}
                className="group relative flex flex-col overflow-hidden border-2 bg-[#0b0b0b] text-left transition-transform duration-200 hover:-translate-y-1 focus:outline-none"
              >
                {/* Colored top strip */}
                <div
                  style={{ backgroundColor: founder.accent }}
                  className="h-1.5 w-full"
                />

                {/* Canvas */}
                <div
                  className={`relative flex aspect-[16/10] w-full items-center justify-center p-5 md:p-6  ${
                    isDarkCanvas ? "pgm-dot-grid bg-[#0d0d0d]" : "pgm-dot-grid-light bg-[#f4f2ee]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-1 font-staatliches text-5xl leading-none text-white/[0.08] md:text-6xl"
                  >
                    {founder.code}
                  </span>

                  <img
                    src={founder.image}
                    alt={`PGM Crew ${founder.initial}`}
                    loading="lazy"
                    className="relative z-10 h-full w-full object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.9)] transition-transform duration-300 md:group-hover:scale-110 md:group-hover:-rotate-2"
                  />
                </div>

                {/* Plaque footer */}
                <div className="flex items-center justify-between border-t border-neutral-800 px-4 py-3 text-[#f4f2ee]">
                  <div className="flex items-center gap-2.5">
                    <span
                      style={{ backgroundColor: founder.accent }}
                      className="h-2.5 w-2.5 rounded-full"
                    />
                    <span className="font-outfit text-base font-black uppercase tracking-tight">
                      {founder.initial}
                    </span>
                  </div>

                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                    {founder.code} / {founder.style}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="border-t border-neutral-300 px-5 py-10 md:px-10 md:py-14">
        <div className="grid gap-6 md:grid-cols-3 md:gap-10">
          {archiveItems.map((item, index) => (
            <div key={item.title} className="border-t-2 border-black pt-4">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em]">
                <span className="text-neutral-500">0{index + 1}</span>
                <span
                  style={{ backgroundColor: item.accent }}
                  className="h-2 w-2"
                />
              </div>
              <h3 className="mt-2 font-outfit text-lg font-extrabold uppercase tracking-tight">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-neutral-300 bg-[#0b0b0b] px-5 py-12 text-[#f4f2ee] md:px-10 md:py-16">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-neutral-400">
              Archive
            </p>
            <h2 className="mt-2 max-w-xl font-outfit text-3xl font-black uppercase leading-tight tracking-tight md:text-5xl">
              Lihat apa yang sudah terkumpul.
            </h2>
          </div>

          <Link
            to="/gallery"
            className="group inline-flex min-h-[52px] w-fit shrink-0 items-center gap-2 bg-[#f4f2ee] px-7 font-mono text-xs uppercase tracking-[0.2em] text-black transition active:bg-[#ff2e93] active:text-white md:hover:bg-[#ff2e93] md:hover:text-white"
          >
            Buka Gallery
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <p className="mt-10 border-neutral-800 pt-6 font-mono text-[11px] uppercase tracking-widest text-neutral-500 ">
          <a
            className="px-2 inline-flex min-h-[25px] items-center border border-white rounded-md hover:-translate-y-0.5 hover:bg-white hover:text-black hover:shadow-[3px_3px_0_#ff2e93]"
            href="https://www.instagram.com/programgraffitimachine_404?dmpr=ZXh5MGZsdG5xZWhz"
          >
            @programgraffitimachine_404
          </a>
        </p>
      </section>
    </main>
  );
}
