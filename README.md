# ImageLab

Free image utilities that run entirely in the visitor's browser. No uploads, no
accounts, no server-side image processing.

Built with Next.js (App Router), JavaScript and Tailwind CSS v4. Every route is
statically prerendered, so the whole site can be served from a CDN.

```bash
npm run dev     # development
npm run build   # production build
npm start       # serve the production build
npx eslint src  # lint
```

Set `NEXT_PUBLIC_SITE_URL` in the deployment environment. It drives canonical
URLs, Open Graph URLs, the sitemap and the robots file. It defaults to
`https://imagelab.app`.

## How the image processing works

There is no image-processing dependency. Decoding, scaling and encoding all use
platform APIs — `createImageBitmap` and Canvas/OffscreenCanvas — which keeps the
download small and means the tool is limited only by what the browser can do.

- `src/lib/image/engine.js` — `processImage` handles every operation: compress,
  convert, resize and crop. Environment-agnostic, so the same code runs in a
  worker and on the main thread.
- `src/lib/image/compress.worker.js` — worker wrapper.
- `src/lib/image/client.js` — `processFile` picks the worker path and falls back
  to in-page processing when workers or OffscreenCanvas aren't available.
- `src/lib/pdf/build.js` — a small PDF writer. PDF carries JPEG verbatim through
  the DCTDecode filter, so building a photo PDF needs no library: just the
  object graph, an xref table and the JPEG bytes as image streams.

Nothing in that folder is in the initial bundle. It is dynamically imported when
a file is selected (and preloaded on hover over the drop zone).

Details worth knowing:

- **Where shrinking is the goal, output is never larger than the input, and
  never trivially smaller.** This applies to the `quality` and `target` modes.
  Converting, resizing and cropping are asked for on their own merits, so a
  larger file is a legitimate result there and is simply reported.
  Re-encoding a small, already-optimised file can genuinely produce a bigger
  one. Size-driven paths are capped at one byte under the original, and a result
  that saves less than `MIN_SAVING_RATIO` (3%) is rejected outright — shaving
  0.1% costs a full re-encode of real quality for nothing. When nothing
  worthwhile is possible the UI says so plainly and disables the download
  instead of handing back a worse file.
- A size budget only applies in target mode. Callers pass `targetBytes` in both
  modes, so the ceiling is gated on `mode`, not on the value being present.
- The quality search maximises size *within* the ceiling, so the ceiling must be
  exclusive — an inclusive bound lets it settle on a result exactly equal to the
  source, which the guard then discards along with the smaller candidate it had
  already found.
- EXIF orientation is applied at decode, so phone photos aren't rotated.
- Large downscales are done in halving steps, which avoids the aliasing a single
  `drawImage` produces.
- JPEG output fills a white background first, because JPEG has no alpha channel.
  When that flattens real transparency the UI says so.
- Target-size mode binary-searches the quality range for the *largest* file that
  fits the budget, and only reduces dimensions when the whole range overshoots.
  It re-searches quality at each new size rather than reusing the floor.
- The browser is allowed to silently fall back to PNG for a format it can't
  write. The encoder checks the returned blob's type and raises a clear error
  instead of handing back a much larger file labelled as compressed.

## Design

Warm neutrals carry the whole interface. There are exactly two accents — one
for interaction, one for a positive result — because colour is information
here, not decoration. Primary actions are solid ink (and solid paper in dark
mode). Tokens live at the top of `src/app/globals.css`.

Theming has three states: no `data-theme` follows the OS, `data-theme="light"`
and `"dark"` are explicit choices from the header toggle. An inline script in
the document head applies a stored choice before first paint, so the page never
flashes the wrong theme. `ThemeToggle` reads that external state with
`useSyncExternalStore` rather than an effect.

The dark token block is duplicated between a media query and an attribute
selector because plain CSS cannot share a declaration block between the two —
keep them in sync.

Layout is deliberately wide (`max-w-[1440px]`): the tools are the product and
should use the screen. Supporting content sits in labelled editorial rows
(`SectionRow`) rather than another stack of full-width headings, and the tool
index is a divided list rather than a card grid.

The compressor renders as an app shell — toolbar, body, action footer — with
the result readout as a three-cell strip and a draggable before/after wipe
(`CompareSlider`). Two thumbnails side by side can't show whether compression
cost you anything; overlaying the same pixels and letting the user drag the
seam can. Clicking through opens a full-size viewer so quality can be judged
before downloading anything.

## Adding a tool

Tools are data. `src/lib/tools/` holds one configuration file per tool and an
`index.js` registry.

1. Create `src/lib/tools/<slug>.js` exporting a configuration object. Copy the
   shape from `image-compressor.js`: slug, name, status, icon, h1, lead,
   cardLead, title, description, `ui`, steps, formats, notes, faq,
   relatedTools. Keep the copy short — the tool should explain itself.
2. Import it in `src/lib/tools/index.js` and add it to the `configured` array.
3. If it needs an interface that doesn't exist yet, add one entry to `TOOL_UIS`
   in `src/components/tool/ToolMount.js`.

Most tools need no new UI at all. `CompressorTool` covers compression,
target-size and format conversion — the four converters are configuration only.
When a tool does need its own interface, `useImageJob` owns selection,
validation, decoding, job superseding, object URLs and download, and `ToolShell`
owns the frame, so a new tool is a settings panel rather than another copy of
that logic. `ResizerTool` and `CropperTool` are both built that way.

Setting `status: "live"` is what publishes it. The route, the sitemap entry, the
navigation, the footer, the breadcrumbs, the structured data and the internal
links from other tools all derive from the registry.

Tools with `status: "planned"` are listed on the site but have no URL, and
`/tools/<slug>` returns 404 for them. That is deliberate — an empty page is
worse than no page.

The existing compressors share one UI (`compressor`) configured differently:
quality mode vs target-size mode, different accepted inputs, different output
formats. A tool only warrants its own page when it does something genuinely
different, not when it's the same page with a keyword swapped.

## SEO

- `src/lib/seo/metadata.js` — one builder for title, description, canonical,
  Open Graph, Twitter and robots. Titles and descriptions are hand-written per
  tool; the builder assembles them and drops the brand suffix when a title needs
  the character budget.
- `src/lib/seo/structured-data.js` — WebApplication, BreadcrumbList and FAQPage
  JSON-LD, generated from the same configuration that renders the visible page,
  so the markup can't describe content that isn't there.
- `src/app/sitemap.js` / `src/app/robots.js` — generated from the registry.
- `src/app/opengraph-image.js` and `src/app/tools/[slug]/opengraph-image.js` —
  per-tool social cards, rendered at build time from the shared template in
  `src/lib/seo/og-template.js`.

## Analytics

`src/lib/analytics.js` defines the events (tool opened, file selected,
processing started/completed/failed, download clicked) and a `setAnalyticsSink`
hook. No provider is wired up and nothing is sent anywhere. Payloads are
restricted to an allow-list of non-identifying fields, and sizes, durations and
reductions are bucketed rather than recorded exactly. Image contents and file
names are never included.

## Monetisation

`src/components/layout/AdSlot.js` marks three reserved positions on every tool
page — below the tool, mid-content and above the footer. It renders nothing
unless `NEXT_PUBLIC_ADS_ENABLED` is `true`, so there is no markup, no layout
shift and no third-party script today. No slot sits above or inside the tool.
