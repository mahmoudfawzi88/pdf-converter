let workerReady = false;

async function loadPdfJs() {
  const pdfjs = await import("pdfjs-dist");
  if (!workerReady) {
    pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
    workerReady = true;
  }
  return pdfjs;
}

export async function renderPageAtScale(
  file: File,
  pageNumber: number,
  scale: number,
): Promise<{ dataUrl: string; width: number; height: number; pdfWidth: number; pdfHeight: number }> {
  const pdfjs = await loadPdfJs();
  const bytes = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: bytes }).promise;
  const page = await pdf.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas not supported");

  canvas.width = viewport.width;
  canvas.height = viewport.height;
  await page.render({ canvasContext: context, viewport, canvas }).promise;

  const baseViewport = page.getViewport({ scale: 1 });
  return {
    dataUrl: canvas.toDataURL("image/jpeg", 0.92),
    width: viewport.width,
    height: viewport.height,
    pdfWidth: baseViewport.width,
    pdfHeight: baseViewport.height,
  };
}
