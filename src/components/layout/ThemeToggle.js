"use client";

import { useSyncExternalStore } from "react";

const ORDER = ["system", "light", "dark"];

const LABELS = {
  system: "Theme: match system",
  light: "Theme: light",
  dark: "Theme: dark",
};

const CHANGE_EVENT = "imagelab:themechange";

function apply(theme) {
  const root = document.documentElement;
  if (theme === "system") {
    delete root.dataset.theme;
    localStorage.removeItem("theme");
  } else {
    root.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/* The stored preference lives outside React — in localStorage and on the html
   element, both written before hydration by the inline script in the document
   head. useSyncExternalStore is the supported way to read that kind of state
   without an effect that immediately sets state again. */

function subscribe(onChange) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getSnapshot() {
  try {
    const stored = localStorage.getItem("theme");
    return stored === "light" || stored === "dark" ? stored : "system";
  } catch {
    return "system";
  }
}

// There is no preference on the server, so the markup renders the neutral
// state and React reconciles once the real value is readable.
const getServerSnapshot = () => "system";

function Icon({ theme }) {
  if (theme === "light") {
    return (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" className="size-[18px]">
        <circle cx="10" cy="10" r="3.6" />
        <path d="M10 2v1.6M10 16.4V18M18 10h-1.6M3.6 10H2M15.7 4.3l-1.1 1.1M5.4 14.6l-1.1 1.1M15.7 15.7l-1.1-1.1M5.4 5.4 4.3 4.3" />
      </svg>
    );
  }
  if (theme === "dark") {
    return (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true" className="size-[18px]">
        <path d="M16.5 11.8A6.8 6.8 0 0 1 8.2 3.5a6.8 6.8 0 1 0 8.3 8.3Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-[18px]">
      <rect x="2.5" y="3.5" width="15" height="10" rx="2" />
      <path d="M7 17h6" />
    </svg>
  );
}

/**
 * Cycles system → light → dark. The initial value is read in an inline script
 * in the document head so the page never paints the wrong theme first; this
 * component only mirrors that state once React is running.
 */
export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <button
      type="button"
      onClick={() => apply(ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length])}
      title={LABELS[theme]}
      aria-label={`${LABELS[theme]}. Activate to change.`}
      className="flex size-9 items-center justify-center rounded-lg border border-line text-muted transition-colors hover:border-line-strong hover:text-ink"
    >
      <Icon theme={theme} />
    </button>
  );
}
