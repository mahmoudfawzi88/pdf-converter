"use client";

import { useCallback, useState } from "react";
import { FileWorkspace } from "./FileWorkspace";
import { MergeSidebar } from "./MergeSidebar";
import { SuccessView } from "./SuccessView";
import { UploadZone } from "./UploadZone";
import { mergePdfFiles } from "@/lib/pdf/merge";
import { renderPdfThumbnail } from "@/lib/pdf/thumbnail";
import type { MergeStep, PdfFileItem } from "@/types/pdf";

function createId() {
  return crypto.randomUUID();
}

async function buildItems(files: File[]): Promise<PdfFileItem[]> {
  return Promise.all(
    files.map(async (file) => ({
      id: createId(),
      file,
      name: file.name,
      thumbnail: await renderPdfThumbnail(file),
    })),
  );
}

export function MergeTool() {
  const [step, setStep] = useState<MergeStep>("upload");
  const [files, setFiles] = useState<PdfFileItem[]>([]);
  const [mergedBlob, setMergedBlob] = useState<Blob | null>(null);
  const [isMerging, setIsMerging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addFiles = useCallback(async (incoming: File[]) => {
    setError(null);
    const items = await buildItems(incoming);
    setFiles((prev) => {
      const next = [...prev, ...items];
      if (next.length > 0) setStep("organize");
      return next;
    });
  }, []);

  const handleMerge = useCallback(async () => {
    if (files.length < 2) return;
    setIsMerging(true);
    setError(null);
    try {
      const bytes = await mergePdfFiles(files.map((f) => f.file));
      setMergedBlob(new Blob([bytes as BlobPart], { type: "application/pdf" }));
      setStep("success");
    } catch {
      setError("Something went wrong while merging. Please try again.");
    } finally {
      setIsMerging(false);
    }
  }, [files]);

  const handleStartOver = useCallback(() => {
    setFiles([]);
    setMergedBlob(null);
    setStep("upload");
    setError(null);
  }, []);

  if (step === "upload") {
    return <UploadZone onFilesSelected={addFiles} />;
  }

  if (step === "success" && mergedBlob) {
    return (
      <SuccessView
        mergedBlob={mergedBlob}
        onBack={() => setStep("organize")}
        onStartOver={handleStartOver}
      />
    );
  }

  return (
    <>
      <FileWorkspace
        files={files}
        onReorder={setFiles}
        onAddFiles={addFiles}
        onRemove={(id) => {
          setFiles((prev) => {
            const next = prev.filter((f) => f.id !== id);
            if (next.length === 0) setStep("upload");
            return next;
          });
        }}
        onSortAlphabetically={() => {
          setFiles((prev) => [...prev].sort((a, b) => a.name.localeCompare(b.name)));
        }}
      />
      <MergeSidebar fileCount={files.length} isMerging={isMerging} onMerge={handleMerge} />
      {error && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-foreground px-5 py-2.5 text-sm text-white shadow-lg">
          {error}
        </div>
      )}
    </>
  );
}
