import { Terminal } from "lucide-react";
import { useEffect, useState } from "react";
import { SITE_CONFIG } from "@/config/site";
import ThemeToggle from "../ThemeToggle";

type HeaderProps = {
  WRAP: string;
  FOCUS: string;
  PRIMARY: string;
  scrollToSection: (targetId: string) => void;
};

const NAV = [
  ["#services", "Services"],
  ["#pricing", "Pricing"],
  ["#portfolio", "Portfolio"],
  ["#team", "Founders"],
  ["#intake", "Project Intake"],
] as const;

const { brand } = SITE_CONFIG;

export default function Header({
  WRAP,
  FOCUS,
  PRIMARY,
  scrollToSection,
}: HeaderProps) {
  const MAX_SCROLL = 10;

  const [scroll_pos, setScrollPos] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrollPos(window.scrollY >= MAX_SCROLL);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed z-50 border transition-[top,inset-inline,background-color,box-shadow,border-radius] duration-300 ease-out ${
        scroll_pos
          ? "inset-x-4 top-3 rounded-full border-(--bg-hero) bg-(--bg-canvas)/60 shadow-2xl backdrop-blur-lg md:inset-x-30"
          : "inset-x-0 top-10 rounded-none border-transparent bg-transparent"
      }`}
    >
      <div
        className={`${WRAP} flex min-h-16 items-center justify-between gap-4`}
      >
        <button
          type="button"
          onClick={() => scrollToSection("#")}
          className={`flex cursor-pointer items-center gap-2.5 ${FOCUS}`}
        >
          <span className="inline-flex items-center gap-1.5 rounded-md border border-(--border-line) bg-(--bg-card) px-2 py-1 font-mono text-xs font-semibold">
            <Terminal className="size-3.5 text-[#B8860B]" />
            {brand.promptPrefix}
            <span
              className="h-3.5 w-1.5 bg-[#B8860B] motion-safe:animate-pulse"
              aria-hidden="true"
            />
          </span>
          <span className="hidden font-serif text-lg font-bold sm:block">
            {brand.name}
          </span>
        </button>

        <nav aria-label="Main" className="hidden gap-7 text-sm md:flex">
          {NAV.slice(0, 4).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => scrollToSection(id)}
              className={`cursor-pointer text-(--text-secondary) hover:text-(--text-primary) ${FOCUS}`}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => scrollToSection("#intake")}
            className={`${PRIMARY} hidden! min-h-10! px-5! sm:block! md:inline-flex`}
          >
            Project Intake
          </button>
        </div>
      </div>
      <nav
        aria-label="Mobile"
        className="flex gap-5 overflow-x-auto px-5 pb-3 text-sm whitespace-nowrap text-(--text-secondary) md:hidden"
      >
        {NAV.map(([id, label]) => (
          <button key={id} type="button" onClick={() => scrollToSection(id)}>
            {label}
          </button>
        ))}
      </nav>
    </header>
  );
}
