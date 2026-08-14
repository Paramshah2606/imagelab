/** Stated at the level that is actually true: the processing is local. */
export default function PrivacyNote() {
  return (
    <p className="flex items-center justify-center gap-1.5 text-[13px] text-subtle sm:justify-start">
      <svg
        className="size-3.5 shrink-0"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M10 2.5 4 5v4.5c0 3.4 2.4 6.6 6 8 3.6-1.4 6-4.6 6-8V5l-6-2.5Z" />
        <path d="m7.5 10 1.75 1.75L13 8.25" />
      </svg>
      Processed on your device. Never uploaded.
    </p>
  );
}
