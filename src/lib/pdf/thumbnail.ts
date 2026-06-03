let workerReady = false;

async function loadPdfJs() {
  const pdfjs = await import("pdfjs-dist");
  if (!workerReady) {
    pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
    workerReady = true;
  }
  return pdfjs;
}

async function openPdfFromBytes(bytes: ArrayBuffer) {
  const pdfjs = await loadPdfJs();
  return pdfjs.getDocument({ data: bytes.slice(0) }).promise;
}

async function readFileBytes(file: File): Promise<ArrayBuffer> {
  return file.arrayBuffer();
}

export async function getPdfPageCount(file: File): Promise<number> {
  if (typeof window === "undefined") return 0;

  const { PDFDocument } = await import("pdf-lib");
  const bytes = await readFileBytes(file);
  const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
  return pdf.getPageCount();
}

async function renderPageToDataUrl(
  bytes: ArrayBuffer,
  pageNumber: number,
  scale = 0.35,
): Promise<string | undefined> {
  if (typeof window === "undefined") return undefined;

  try {
    const pdf = await openPdfFromBytes(bytes);
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return undefined;

    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: context, viewport, canvas }).promise;
    return canvas.toDataURL("image/jpeg", 0.82);
  } catch {
    return undefined;
  }
}

export async function renderPdfThumbnail(file: File): Promise<string | undefined> {
  const bytes = await readFileBytes(file);
  return renderPageToDataUrl(bytes, 1);
}

export async function renderPageThumbnail(
  file: File,
  pageNumber: number,
): Promise<string | undefined> {
  const bytes = await readFileBytes(file);
  return renderPageToDataUrl(bytes, pageNumber);
}

export async function renderAllPageThumbnails(
  file: File,
  onProgress?: (loaded: number, total: number) => void,
): Promise<(string | undefined)[]> {
  if (typeof window === "undefined") return [];

  const bytes = await readFileBytes(file);

  try {
    const pdf = await openPdfFromBytes(bytes);
    const total = pdf.numPages;
    const thumbnails: (string | undefined)[] = [];

    for (let i = 1; i <= total; i++) {
      try {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 0.35 });
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        if (!context) {
          thumbnails.push(undefined);
          continue;
        }

        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: context, viewport, canvas }).promise;
        thumbnails.push(canvas.toDataURL("image/jpeg", 0.82));
      } catch {
        thumbnails.push(undefined);
      }
      onProgress?.(i, total);
    }

    return thumbnails;
  } catch {
    const total = await getPdfPageCount(file);
    onProgress?.(total, total);
    return Array.from({ length: total }, () => undefined);
  }
}
