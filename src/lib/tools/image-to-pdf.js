const tool = {
  slug: "image-to-pdf",
  name: "Image to PDF",
  navLabel: "Image to PDF",
  status: "live",
  category: "convert",
  featured: true,
  icon: "pdf",
  updated: "2026-08-14",

  h1: "Convert images to PDF",
  lead: "Drop in several photos or scans, order them, and get one PDF back.",
  cardLead: "Combine images into one PDF.",

  primaryIntent: "conversion",
  primaryKeyword: "image to pdf",
  secondaryKeywords: ["jpg to pdf", "png to pdf", "combine images into pdf", "photo to pdf"],

  title: "Image to PDF — Combine JPG or PNG Into One File",
  description:
    "Turn images into a single PDF in your browser. Reorder pages, pick a page size, and download. Nothing is uploaded.",

  ui: {
    component: "pdf",
    accept: ["image/jpeg", "image/png", "image/webp"],
    defaultQuality: 0.92,
    // Scanned pages arrive at absurd resolutions; capping keeps the PDF usable.
    maxPageDimension: 2400,
    downloadSuffix: "pdf",
  },

  steps: ["Drop in your images", "Put them in order", "Create the PDF"],

  formats: { in: ["JPG", "PNG", "WebP"], out: ["PDF"] },

  notes: [
    "Images go into the PDF as JPEG, which is what keeps the file small. Transparency is flattened onto white, because PDF image streams have no alpha channel.",
    "Everything is assembled in your browser — the PDF is written locally and never touches a server, which matters when the pages are documents rather than photos.",
  ],

  faq: [
    {
      question: "Can I put several images in one PDF?",
      answer:
        "Yes. Add as many as you need, then use the arrows on each thumbnail to set the page order before creating the file.",
    },
    {
      question: "What page size will I get?",
      answer:
        "A4 by default, with the image centred and scaled to fit. Letter is available, and 'Match image' makes each page exactly the size of its image so nothing is scaled or bordered.",
    },
    {
      question: "Will my scans stay readable?",
      answer:
        "Yes. Pages are encoded at high quality and capped at 2400px on the longest edge, which is well above what's needed to read a scanned document on screen or in print.",
    },
    {
      question: "Are my documents uploaded?",
      answer:
        "No. The PDF is built in your browser with JavaScript. Nothing is sent anywhere, which is the point when the pages are personal documents.",
    },
  ],

  relatedTools: ["image-compressor", "image-converter", "image-resizer"],
};

export default tool;
