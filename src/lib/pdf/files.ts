export function isPdfFile(file: File): boolean {
  const name = file.name.toLowerCase();
  return file.type === "application/pdf" || name.endsWith(".pdf");
}

export function getPdfFromFileList(list: FileList | null): File | null {
  if (!list?.length) return null;
  return Array.from(list).find(isPdfFile) ?? null;
}

export function getPdfFromDataTransfer(dataTransfer: DataTransfer): File | null {
  const fromFiles = getPdfFromFileList(dataTransfer.files);
  if (fromFiles) return fromFiles;

  for (const item of Array.from(dataTransfer.items)) {
    if (item.kind !== "file") continue;
    const file = item.getAsFile();
    if (file && isPdfFile(file)) return file;
  }

  return null;
}

export function preventFileDropDefaults(event: React.DragEvent) {
  event.preventDefault();
  event.stopPropagation();
}
