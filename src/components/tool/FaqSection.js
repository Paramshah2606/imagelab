/**
 * Answers stay in the DOM when collapsed, which is what makes the matching
 * FAQPage structured data accurate.
 */
export default function FaqSection({ faq }) {
  if (!faq?.length) return null;

  return (
    <div className="-mt-3.5 divide-y divide-line">
      {faq.map((item) => (
        <details key={item.question} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3.5 text-left [&::-webkit-details-marker]:hidden">
            <h3 className="text-[15px] font-medium text-ink">{item.question}</h3>
            <svg
              className="size-4 shrink-0 text-subtle transition-transform group-open:rotate-45"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M8 3v10M3 8h10" />
            </svg>
          </summary>
          <p className="max-w-xl pb-4 text-[15px] leading-relaxed text-muted">
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  );
}
