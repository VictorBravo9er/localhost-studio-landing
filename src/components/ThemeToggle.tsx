import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

type Theme = "auto" | "dark" | "light";

const THEME_OPTIONS: { label: string; value: Theme }[] = [
  { label: "Auto", value: "auto" },
  { label: "Dark", value: "dark" },
  { label: "Light", value: "light" },
];

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(
    (window.localStorage.getItem("theme") as Theme) || "auto",
  );

  useEffect(() => {
    if (theme === "auto") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;

    window.localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <fieldset className="inline-flex items-center rounded-full border border-(--border-line) bg-(--bg-card) p-0.5 text-(--text-secondary)">
      <legend className="sr-only">Color theme</legend>
      {THEME_OPTIONS.map((option) => {
        const isActive = theme === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setTheme(option.value)}
            className={`inline-flex h-8 cursor-pointer items-center justify-center rounded-full text-[10px] font-semibold tracking-wider uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--accent-gold) ${
              option.value === "auto" ? "px-2.5" : "size-8"
            } ${
              isActive
                ? "bg-(--text-primary) text-(--bg-canvas)"
                : "hover:text-(--text-primary)"
            }`}
            aria-label={`${option.label} theme`}
            aria-pressed={isActive}
            title={`${option.label} theme`}
          >
            {option.value === "auto" ? (
              <span>Auto</span>
            ) : option.value === "dark" ? (
              <Moon className="size-4" aria-hidden="true" />
            ) : (
              <Sun className="size-4" aria-hidden="true" />
            )}
          </button>
        );
      })}
    </fieldset>
  );
}
