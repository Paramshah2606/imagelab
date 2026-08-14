/**
 * Editorial two-column section: the heading sits in a narrow left rail and the
 * content runs beside it. Gives the supporting content real structure instead
 * of another stack of full-width headings.
 */
export default function SectionRow({ id, title, children }) {
  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="grid gap-4 border-t border-line pt-8 lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-10"
    >
      <h2
        id={`${id}-heading`}
        className="text-[13px] font-medium uppercase tracking-wider text-subtle"
      >
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
