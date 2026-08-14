/**
 * Renders JSON-LD. Kept in one place so escaping is handled consistently —
 * a raw `<` inside a string would otherwise be able to close the script tag.
 */
export default function JsonLd({ schema }) {
  const items = Array.isArray(schema) ? schema : [schema];

  return (
    <>
      {items.filter(Boolean).map((item, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(item).replace(/</g, "\\u003c"),
          }}
        />
      ))}
    </>
  );
}
