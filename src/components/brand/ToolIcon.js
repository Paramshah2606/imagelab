/**
 * Line icons, one per tool. Drawn on a 24px grid with a consistent 1.6 stroke
 * so a new tool's icon slots in without looking foreign.
 */
const PATHS = {
  compress: (
    <>
      <path d="M4 12h16" />
      <path d="M8 7.5 12 4l4 3.5" />
      <path d="M8 16.5 12 20l4-3.5" />
    </>
  ),
  jpg: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="3" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="M4 16.5 9 12l4 3.5 3-2.5 4 3.5" />
    </>
  ),
  png: (
    <>
      <rect x="3.5" y="3.5" width="8" height="8" rx="2" />
      <rect x="12.5" y="12.5" width="8" height="8" rx="2" />
      <path d="M12.5 3.5h8v8" strokeDasharray="2.5 2.5" />
      <path d="M11.5 20.5h-8v-8" strokeDasharray="2.5 2.5" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  resize: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
      <path d="M9 15V9h6" />
      <path d="M9 9l6 6" />
    </>
  ),
  convert: (
    <>
      <path d="M4 8h12l-3-3" />
      <path d="M20 16H8l3 3" />
    </>
  ),
  webp: (
    <>
      <path d="M3 7.5 6 17l3-6.5L12 17l3-9.5" />
      <path d="M17.5 12.5h3.5a2 2 0 0 0 0-4h-3.5v8" />
    </>
  ),
  crop: (
    <>
      <path d="M6.5 2.5v15h15" />
      <path d="M2.5 6.5h15v15" />
    </>
  ),
  pdf: (
    <>
      <path d="M6.5 2.5h7l5 5v14h-12z" />
      <path d="M13.5 2.5v5h5" />
      <path d="M9 16h6" />
    </>
  ),
};

export default function ToolIcon({ name, className = "size-5" }) {
  const paths = PATHS[name] || PATHS.compress;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths}
    </svg>
  );
}
