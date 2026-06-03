import JSZip from "jszip";
import { PDFDocument } from "pdf-lib";
import { downloadBlob } from "./merge";

export type PageRangeInput = {
  from: number;
  to: number;
};

async function loadPdf(file: File) {
  const bytes = await file.arrayBuffer();
  return PDFDocument.load(bytes, { ignoreEncryption: true });
}

function baseName(filename: string) {
  return filename.replace(/\.pdf$/i, "");
}

export async function splitByRanges(
  file: File,
  ranges: PageRangeInput[],
  mergeIntoOne: boolean,
): Promise<{ name: string; bytes: Uint8Array }[]> {
  const pdf = await loadPdf(file);
  const name = baseName(file.name);

  if (mergeIntoOne) {
    const merged = await PDFDocument.create();
    for (const range of ranges) {
      const indices = pageIndices(range.from, range.to);
      const pages = await merged.copyPages(pdf, indices);
      pages.forEach((page) => merged.addPage(page));
    }
    return [{ name: `${name}_split.pdf`, bytes: await merged.save() }];
  }

  const results: { name: string; bytes: Uint8Array }[] = [];
  for (let i = 0; i < ranges.length; i++) {
    const range = ranges[i];
    const doc = await PDFDocument.create();
    const indices = pageIndices(range.from, range.to);
    const pages = await doc.copyPages(pdf, indices);
    pages.forEach((page) => doc.addPage(page));
    results.push({
      name: `${name}_pages_${range.from}-${range.to}.pdf`,
      bytes: await doc.save(),
    });
  }
  return results;
}

export async function extractPages(
  file: File,
  pageNumbers: number[],
  mergeIntoOne = false,
): Promise<{ name: string; bytes: Uint8Array }[]> {
  const pdf = await loadPdf(file);
  const name = baseName(file.name);

  if (mergeIntoOne) {
    const doc = await PDFDocument.create();
    const pages = await doc.copyPages(
      pdf,
      pageNumbers.map((pageNum) => pageNum - 1),
    );
    pages.forEach((page) => doc.addPage(page));
    return [{ name: `${name}_extracted.pdf`, bytes: await doc.save() }];
  }

  const results: { name: string; bytes: Uint8Array }[] = [];

  for (const pageNum of pageNumbers) {
    const doc = await PDFDocument.create();
    const [page] = await doc.copyPages(pdf, [pageNum - 1]);
    doc.addPage(page);
    results.push({
      name: `${name}_page_${pageNum}.pdf`,
      bytes: await doc.save(),
    });
  }

  return results;
}

export function parsePageSelection(
  input: string,
  pageCount: number,
): { pages: number[] } | { error: string } {
  const trimmed = input.trim();
  if (!trimmed) return { pages: [] };

  const pages = new Set<number>();

  for (const part of trimmed.split(",")) {
    const token = part.trim();
    if (!token) continue;

    if (token.includes("-")) {
      const [startStr, endStr] = token.split("-").map((value) => value.trim());
      const start = Number(startStr);
      const end = Number(endStr);

      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 1 ||
        end > pageCount ||
        start > end
      ) {
        return {
          error: `Invalid range "${token}". Use pages between 1 and ${pageCount}, e.g. 1,5-8.`,
        };
      }

      for (let i = start; i <= end; i++) pages.add(i);
      continue;
    }

    const page = Number(token);
    if (!Number.isInteger(page) || page < 1 || page > pageCount) {
      return {
        error: `Invalid page "${token}". Use pages between 1 and ${pageCount}, e.g. 1,5-8.`,
      };
    }
    pages.add(page);
  }

  return { pages: [...pages].sort((a, b) => a - b) };
}

export function formatPageSelection(pages: number[]): string {
  if (!pages.length) return "";

  const sorted = [...pages].sort((a, b) => a - b);
  const parts: string[] = [];
  let rangeStart = sorted[0];
  let rangeEnd = sorted[0];

  for (let i = 1; i <= sorted.length; i++) {
    if (i < sorted.length && sorted[i] === rangeEnd + 1) {
      rangeEnd = sorted[i];
      continue;
    }

    parts.push(rangeStart === rangeEnd ? String(rangeStart) : `${rangeStart}-${rangeEnd}`);

    if (i < sorted.length) {
      rangeStart = sorted[i];
      rangeEnd = sorted[i];
    }
  }

  return parts.join(",");
}

export async function downloadSplitResults(results: { name: string; blob: Blob }[]) {
  if (results.length === 0) return;

  if (results.length === 1) {
    downloadBlob(results[0].blob, results[0].name);
    return;
  }

  const zip = new JSZip();
  for (const result of results) {
    zip.file(result.name, result.blob);
  }
  const zipBlob = await zip.generateAsync({ type: "blob" });
  downloadBlob(zipBlob, "split_pdfs.zip");
}

function pageIndices(from: number, to: number) {
  return Array.from({ length: to - from + 1 }, (_, i) => from - 1 + i);
}

export function clampPage(value: number, pageCount: number) {
  return Math.min(Math.max(1, value), pageCount);
}

export function validateRanges(ranges: PageRangeInput[], pageCount: number): string | null {
  if (!ranges.length) return "Add at least one range.";

  for (const range of ranges) {
    if (range.from < 1 || range.to > pageCount) {
      return `Pages must be between 1 and ${pageCount}.`;
    }
    if (range.from > range.to) {
      return "The start page must be less than or equal to the end page.";
    }
  }

  return null;
}
