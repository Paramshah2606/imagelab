const tool = {
  slug: "compress-jpg",
  name: "JPG Compressor",
  navLabel: "Compress JPG",
  status: "live",
  category: "compress",
  featured: true,
  icon: "jpg",
  updated: "2026-08-14",

  h1: "Compress a JPG",
  lead: "Shrink a JPG or JPEG without changing the format. Runs in your browser.",
  cardLead: "Lower the quality on a JPEG and keep the file a JPEG.",

  primaryIntent: "format-specific",
  primaryKeyword: "compress jpg",
  secondaryKeywords: [
    "compress jpeg",
    "reduce jpg file size",
    "jpg compressor",
    "shrink jpeg",
  ],

  title: "Compress JPG — Shrink JPEG Files Without Uploading",
  description:
    "Reduce JPG and JPEG file size in your browser. Tune the quality, compare against the original, download. Your photos never leave your device.",

  ui: {
    component: "compressor",
    mode: "quality",
    accept: ["image/jpeg"],
    outputFormats: ["image/jpeg", "image/webp"],
    defaultOutput: "image/jpeg",
    defaultQuality: 0.75,
    allowResize: true,
  },

  steps: ["Drop or paste a JPG", "Pick a quality level", "Download"],

  formats: { in: ["JPG", "JPEG"], out: ["JPG", "WebP"] },

  notes: [
    "JPG loss is cumulative, so always compress from your original rather than from a copy you compressed last week.",
    "Switching the output to WebP typically saves another 25–35% at the same visual quality, if whatever you're uploading to accepts it.",
  ],

  faq: [
    {
      question: "Is JPG the same as JPEG?",
      answer:
        "Yes — same format, two spellings. The three-letter version is a leftover from old Windows filename limits.",
    },
    {
      question: "What quality should I pick?",
      answer:
        "75% for photos. Go to 85–90% if the image has text or fine lines in it.",
    },
    {
      question: "Will it look blurry?",
      answer:
        "Not blurry — JPG artefacts show as faint blocks in smooth areas like skies. At 75% and above they're hard to spot.",
    },
    {
      question: "Can I hit an exact file size?",
      answer:
        "Use the target size tool for that. It finds the best quality that fits your limit automatically.",
    },
  ],

  relatedTools: ["compress-image-to-100kb", "image-compressor", "compress-png"],
};

export default tool;
