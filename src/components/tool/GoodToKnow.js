/** Two short notes and the format list. Anything longer belongs in the FAQ. */
export default function GoodToKnow({ notes, formats }) {
  if (!notes?.length && !formats) return null;

  return (
    <div className="space-y-5">
      {notes?.map((note) => (
        <p key={note} className="max-w-xl text-[15px] leading-relaxed text-muted">
          {note}
        </p>
      ))}

      {formats && (
        <dl className="flex flex-wrap items-center gap-x-8 gap-y-2 pt-1 text-[13px]">
          <div className="flex items-center gap-2">
            <dt className="text-subtle">Accepts</dt>
            <dd className="font-medium text-ink">{formats.in.join(", ")}</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt className="text-subtle">Saves as</dt>
            <dd className="font-medium text-ink">{formats.out.join(", ")}</dd>
          </div>
        </dl>
      )}
    </div>
  );
}
