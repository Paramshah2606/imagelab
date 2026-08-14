/**
 * Minimal PDF writer.
 *
 * PDF can carry JPEG data verbatim through the DCTDecode filter, so building a
 * photo PDF needs no library at all — just the object graph, an xref table and
 * the JPEG bytes dropped in as image streams. That keeps the whole feature at
 * a few kilobytes instead of pulling in a PDF toolkit.
 */

/** Page sizes in PostScript points (72 per inch). */
export const PAGE_SIZES = {
  a4: { label: "A4", width: 595.28, height: 841.89 },
  letter: { label: "Letter", width: 612, height: 792 },
  fit: { label: "Image", width: 0, height: 0 },
};

const encoder = new TextEncoder();

function layout(image, pageSize, margin, orientation) {
  // "Match image" makes the page exactly the image's pixel size in points.
  if (!pageSize.width) {
    return {
      pageWidth: image.width,
      pageHeight: image.height,
      drawWidth: image.width,
      drawHeight: image.height,
      x: 0,
      y: 0,
    };
  }

  const landscape =
    orientation === "landscape" ||
    (orientation === "auto" && image.width > image.height);

  const pageWidth = landscape ? pageSize.height : pageSize.width;
  const pageHeight = landscape ? pageSize.width : pageSize.height;

  const available = {
    width: Math.max(1, pageWidth - margin * 2),
    height: Math.max(1, pageHeight - margin * 2),
  };

  const scale = Math.min(available.width / image.width, available.height / image.height);
  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;

  return {
    pageWidth,
    pageHeight,
    drawWidth,
    drawHeight,
    // PDF's origin is bottom-left, so centring is symmetric on both axes.
    x: (pageWidth - drawWidth) / 2,
    y: (pageHeight - drawHeight) / 2,
  };
}

const round = (value) => Number(value.toFixed(3));

/**
 * Build a PDF from JPEG pages.
 *
 * images: [{ bytes: Uint8Array, width, height }] — bytes must be JPEG.
 * Returns a Blob of type application/pdf.
 */
export function buildPdf(images, { pageSize = PAGE_SIZES.a4, margin = 36, orientation = "auto" } = {}) {
  if (!images?.length) throw new Error("A PDF needs at least one page.");

  const chunks = [];
  let length = 0;

  const push = (data) => {
    const bytes = typeof data === "string" ? encoder.encode(data) : data;
    chunks.push(bytes);
    length += bytes.length;
  };

  // offsets[n] is the byte offset of object n, which the xref table needs.
  const offsets = [];
  const openObject = (number) => {
    offsets[number] = length;
    push(`${number} 0 obj\n`);
  };
  const closeObject = () => push("endobj\n");

  const pageCount = images.length;
  const totalObjects = 2 + pageCount * 3;
  const pageNumber = (index) => 3 + index * 3;

  push("%PDF-1.4\n");
  // Binary comment marks the file as containing 8-bit data.
  push(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  openObject(1);
  push("<< /Type /Catalog /Pages 2 0 R >>\n");
  closeObject();

  const kids = images.map((_, index) => `${pageNumber(index)} 0 R`).join(" ");
  openObject(2);
  push(`<< /Type /Pages /Kids [${kids}] /Count ${pageCount} >>\n`);
  closeObject();

  images.forEach((image, index) => {
    const page = pageNumber(index);
    const contents = page + 1;
    const xobject = page + 2;
    const box = layout(image, pageSize, margin, orientation);

    openObject(page);
    push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${round(box.pageWidth)} ${round(box.pageHeight)}] ` +
        `/Resources << /XObject << /Im0 ${xobject} 0 R >> >> /Contents ${contents} 0 R >>\n`,
    );
    closeObject();

    // The cm matrix scales the unit image square to its placed size.
    const stream =
      `q\n${round(box.drawWidth)} 0 0 ${round(box.drawHeight)} ${round(box.x)} ${round(box.y)} cm\n/Im0 Do\nQ\n`;
    openObject(contents);
    push(`<< /Length ${encoder.encode(stream).length} >>\nstream\n`);
    push(stream);
    push("endstream\n");
    closeObject();

    openObject(xobject);
    push(
      `<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} ` +
        `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.bytes.length} >>\nstream\n`,
    );
    push(image.bytes);
    push("\nendstream\n");
    closeObject();
  });

  const xrefOffset = length;
  push(`xref\n0 ${totalObjects + 1}\n`);
  push("0000000000 65535 f \n");
  for (let number = 1; number <= totalObjects; number += 1) {
    push(`${String(offsets[number]).padStart(10, "0")} 00000 n \n`);
  }

  push(`trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  return new Blob(chunks, { type: "application/pdf" });
}
