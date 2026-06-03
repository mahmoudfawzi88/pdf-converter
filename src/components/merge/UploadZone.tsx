"use client";

import { useCallback, useRef, useState } from "react";
import {
  getPdfFromDataTransfer,
  isPdfFile,
  preventFileDropDefaults,
} from "@/lib/pdf/files";

type UploadZoneProps = {
  onFilesSelected: (files: File[]) => void;
};

export function UploadZone({ onFilesSelected }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = useCallback(
    (list: FileList | null) => {
      if (!list?.length) return;
      const pdfs = Array.from(list).filter(isPdfFile);
      if (pdfs.length) onFilesSelected(pdfs);
    },
    [onFilesSelected],
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      preventFileDropDefaults(e);
      setDragOver(false);
      const dropped = getPdfFromDataTransfer(e.dataTransfer);
      if (dropped) onFilesSelected([dropped]);
      else handleFiles(e.dataTransfer.files);
    },
    [handleFiles, onFilesSelected],
  );

  return (
    <section
      className="animate-fade-up flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center px-4 pb-16"
      onDragEnter={preventFileDropDefaults}
      onDragOver={(e) => {
        preventFileDropDefaults(e);
        e.dataTransfer.dropEffect = "copy";
        setDragOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setDragOver(false);
        }
      }}
      onDrop={onDrop}
    >
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Merge PDF files
        </h1>
        <p className="mt-3 text-base text-muted sm:text-lg">
          Combine PDFs in the order you want with the easiest PDF merger available.
        </p>

        <div
          className={`mt-10 flex flex-col items-center gap-4 transition-transform duration-200 ${
            dragOver ? "scale-[1.02]" : ""
          }`}
        >
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={`rounded-full bg-accent px-10 py-4 text-base font-semibold text-white shadow-lg shadow-accent/25 transition-all hover:bg-accent-hover hover:shadow-accent/35 ${
              dragOver ? "drop-active" : ""
            }`}
          >
            Select PDF files
          </button>
          <p className="text-sm text-muted">or drop PDFs here</p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </section>
  );
}
