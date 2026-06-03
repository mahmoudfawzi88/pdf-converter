import { PDFDocument, StandardFonts, rgb, type PDFPage, type RGB } from "pdf-lib";
import type { Annotation, DrawAnnotation, PageRender, ShapeAnnotation } from "@/types/edit";

function hexToRgb(hex: string): RGB {
  const value = hex.replace("#", "");
  const normalized =
    value.length === 3
      ? value
          .split("")
          .map((c) => c + c)
          .join("")
      : value;
  const num = Number.parseInt(normalized, 16);
  return rgb(((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255);
}

function uiToPdfY(y: number, height: number, pageHeight: number) {
  return pageHeight - (y + height) * pageHeight;
}

async function drawStroke(
  pdf: PDFDocument,
  page: PDFPage,
  annotation: DrawAnnotation,
  pageWidth: number,
  pageHeight: number,
) {
  if (annotation.points.length < 2) return;

  const canvas = document.createElement("canvas");
  canvas.width = pageWidth;
  canvas.height = pageHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.strokeStyle = annotation.color;
  ctx.lineWidth = annotation.strokeWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  annotation.points.forEach((point, index) => {
    const x = point.x * pageWidth;
    const y = point.y * pageHeight;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  const png = canvas.toDataURL("image/png");
  const image = await pdf.embedPng(png);
  page.drawImage(image, { x: 0, y: 0, width: pageWidth, height: pageHeight });
}

async function applyAnnotation(
  pdf: PDFDocument,
  page: PDFPage,
  annotation: Annotation,
  pageMeta: PageRender,
) {
  const { pdfWidth, pdfHeight } = pageMeta;

  if (annotation.type === "text") {
    const x = annotation.x * pdfWidth;
    const y = uiToPdfY(annotation.y, annotation.height, pdfHeight) + annotation.fontSize * 0.15;
    page.drawText(annotation.text, {
      x,
      y,
      size: annotation.fontSize,
      font: await pdf.embedFont(StandardFonts.Helvetica),
      color: hexToRgb(annotation.color),
      maxWidth: annotation.width * pdfWidth,
    });
    return;
  }

  if (annotation.type === "image") {
    const isPng = annotation.dataUrl.startsWith("data:image/png");
    const image = isPng
      ? await pdf.embedPng(annotation.dataUrl)
      : await pdf.embedJpg(annotation.dataUrl);
    page.drawImage(image, {
      x: annotation.x * pdfWidth,
      y: uiToPdfY(annotation.y, annotation.height, pdfHeight),
      width: annotation.width * pdfWidth,
      height: annotation.height * pdfHeight,
    });
    return;
  }

  if (annotation.type === "draw") {
    await drawStroke(pdf, page, annotation, pdfWidth, pdfHeight);
    return;
  }

  if (annotation.type === "shape") {
    applyShape(page, annotation, pdfWidth, pdfHeight, hexToRgb(annotation.color));
  }
}

function applyShape(
  page: PDFPage,
  annotation: ShapeAnnotation,
  pdfWidth: number,
  pdfHeight: number,
  color: RGB,
) {
  const x = annotation.x * pdfWidth;
  const y = uiToPdfY(annotation.y, annotation.height, pdfHeight);
  const width = annotation.width * pdfWidth;
  const height = annotation.height * pdfHeight;

  if (annotation.shape === "rectangle") {
    page.drawRectangle({
      x,
      y,
      width,
      height,
      borderColor: color,
      borderWidth: annotation.strokeWidth,
    });
    return;
  }

  if (annotation.shape === "ellipse") {
    page.drawEllipse({
      x: x + width / 2,
      y: y + height / 2,
      xScale: width / 2,
      yScale: height / 2,
      borderColor: color,
      borderWidth: annotation.strokeWidth,
    });
    return;
  }

  page.drawLine({
    start: { x, y: y + height },
    end: { x: x + width, y },
    color,
    thickness: annotation.strokeWidth,
  });
}

export async function saveEditedPdf(
  file: File,
  annotations: Annotation[],
  pageMeta: PageRender[],
): Promise<Uint8Array> {
  const bytes = await file.arrayBuffer();
  const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const pages = pdf.getPages();

  for (let i = 0; i < pages.length; i++) {
    const pageAnnotations = annotations.filter((item) => item.pageIndex === i);
    const meta = pageMeta.find((item) => item.pageNumber === i + 1);
    if (!pageAnnotations.length || !meta) continue;

    for (const annotation of pageAnnotations) {
      await applyAnnotation(pdf, pages[i], annotation, meta);
    }
  }

  return pdf.save();
}
