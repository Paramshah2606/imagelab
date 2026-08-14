const tool = {
  slug: "image-cropper",
  name: "Image Cropper",
  navLabel: "Crop image",
  status: "live",
  category: "edit",
  featured: true,
  icon: "crop",
  updated: "2026-08-14",

  h1: "Crop an image",
  lead: "Drag the box to choose what to keep. Free selection, or a fixed ratio.",
  cardLead: "Free selection or a fixed ratio.",

  primaryIntent: "transactional",
  primaryKeyword: "crop image online",
  secondaryKeywords: ["image cropper", "crop photo", "crop image to square", "crop jpg"],

  title: "Crop Image Online — Free, No Upload",
  description:
    "Crop images in your browser with a draggable selection and fixed ratio presets. The result is cut from the full-resolution original.",

  ui: {
    component: "cropper",
    accept: ["image/jpeg", "image/png", "image/webp"],
    outputFormats: ["auto", "image/jpeg", "image/webp", "image/png"],
    defaultOutput: "auto",
    defaultQuality: 0.9,
    downloadSuffix: "cropped",
  },

  steps: ["Drop or paste an image", "Drag the crop box", "Download"],

  formats: { in: ["JPG", "PNG", "WebP"], out: ["JPG", "PNG", "WebP"] },

  notes: [
    "The crop is taken from your full-resolution original, not from the preview on screen, so you keep every pixel inside the selection.",
    "Fixed ratios are useful when something downstream expects them — 1:1 for profile pictures, 16:9 for video thumbnails, 9:16 for stories.",
  ],

  faq: [
    {
      question: "Does cropping reduce the quality?",
      answer:
        "The pixels you keep are untouched. If the output is a lossy format there's one re-encode, which the quality slider controls.",
    },
    {
      question: "Can I crop to an exact ratio?",
      answer:
        "Yes — pick one of the ratio presets and the selection locks to it while you drag. Choose Free to crop without a constraint.",
    },
    {
      question: "How do I crop a square profile picture?",
      answer: "Select the 1:1 ratio, position the box over the subject, and download.",
    },
    {
      question: "Can I crop and resize at once?",
      answer:
        "Crop here first, then run the result through the image resizer if you also need specific dimensions.",
    },
  ],

  relatedTools: ["image-resizer", "image-compressor", "image-converter"],
};

export default tool;
