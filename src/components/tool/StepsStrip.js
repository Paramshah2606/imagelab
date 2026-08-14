/** Three words each. If a step needs a sentence, the interface isn't clear enough. */
export default function StepsStrip({ steps }) {
  if (!steps?.length) return null;

  return (
    <ol className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] text-muted">
      {steps.map((step, index) => (
        <li key={step} className="flex items-center gap-3">
          {index > 0 && <span className="text-subtle/60">/</span>}
          <span>
            <span className="mr-1.5 text-subtle tabular">{index + 1}</span>
            {step}
          </span>
        </li>
      ))}
    </ol>
  );
}
