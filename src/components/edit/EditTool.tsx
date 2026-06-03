"use client";

import { useCallback, useRef, useState } from "react";
import { SinglePdfUpload } from "@/components/shared/SinglePdfUpload";
import { EditSidebar } from "./EditSidebar";
import { EditSuccessView } from "./EditSuccessView";
import { EditorToolbar } from "./EditorToolbar";
import { EditorViewport } from "./EditorViewport";
import { PageSidebar } from "./PageSidebar";
import { saveEditedPdf } from "@/lib/pdf/edit";
import { renderPageAtScale } from "@/lib/pdf/render-page";
import { getPdfPageCount } from "@/lib/pdf/thumbnail";
import type { Annotation, EditStep, EditTool, PageRender } from "@/types/edit";

export function EditTool() {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<EditStep>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageRender[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(0.75);
  const [tool, setTool] = useState<EditTool>("hand");
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [loadingProgress, setLoadingProgress] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [savedBlob, setSavedBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadFile = useCallback(async (incoming: File) => {
    setError(null);
    setLoadingProgress(0);

    try {
      const count = await getPdfPageCount(incoming);
      if (count < 1) throw new Error("Empty PDF");

      const loadedPages: PageRender[] = [];
      for (let i = 1; i <= count; i++) {
        const rendered = await renderPageAtScale(incoming, i, 1);
        loadedPages.push({ pageNumber: i, ...rendered });
        setLoadingProgress(Math.round((i / count) * 100));
      }

      setFile(incoming);
      setPages(loadedPages);
      setCurrentPage(1);
      setAnnotations([]);
      setStep("edit");
    } catch {
      setError("Could not read this PDF. Please try another file.");
    } finally {
      setLoadingProgress(null);
    }
  }, []);

  const handleToolChange = useCallback((next: EditTool) => {
    setTool(next);
    setSelectedId(null);
    if (next === "image") {
      imageInputRef.current?.click();
    }
  }, []);

  const handleImagePick = useCallback((list: FileList | null) => {
    const picked = list?.[0];
    if (!picked) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPendingImage(reader.result);
        setTool("image");
      }
    };
    reader.readAsDataURL(picked);
  }, []);

  const handleSave = useCallback(async () => {
    if (!file) return;
    setIsSaving(true);
    setError(null);

    try {
      const bytes = await saveEditedPdf(file, annotations, pages);
      const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
      setSavedBlob(blob);
      setStep("success");
    } catch {
      setError("Could not save the PDF. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }, [annotations, file, pages]);

  const handleStartOver = useCallback(() => {
    setStep("upload");
    setFile(null);
    setPages([]);
    setAnnotations([]);
    setSavedBlob(null);
    setPendingImage(null);
    setError(null);
  }, []);

  const currentPageData = pages.find((page) => page.pageNumber === currentPage) ?? null;
  const outputName = file ? file.name.replace(/\.pdf$/i, "_edited.pdf") : "edited.pdf";

  if (step === "upload") {
    return (
      <>
        <SinglePdfUpload
          title="Edit PDF file"
          description="Add text, images, drawings, and shapes to your PDF. All changes are saved on top of the original."
          onFileSelected={loadFile}
        />
        {loadingProgress !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <div className="rounded-2xl bg-surface px-8 py-6 text-center shadow-xl">
              <span className="mx-auto block h-8 w-8 animate-spin rounded-full border-2 border-accent/30 border-t-accent" />
              <p className="mt-4 text-sm font-medium text-foreground">
                Loading PDF… {loadingProgress}%
              </p>
            </div>
          </div>
        )}
        {error && (
          <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-foreground px-5 py-2.5 text-sm text-white shadow-lg">
            {error}
          </div>
        )}
      </>
    );
  }

  if (step === "success" && savedBlob) {
    return (
      <EditSuccessView
        blob={savedBlob}
        filename={outputName}
        onBack={() => setStep("edit")}
        onStartOver={handleStartOver}
      />
    );
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <EditorToolbar activeTool={tool} onToolChange={handleToolChange} />

      <div className="flex min-h-0 flex-1">
        <PageSidebar
          thumbnails={pages.map((page) => ({ pageNumber: page.pageNumber, dataUrl: page.dataUrl }))}
          currentPage={currentPage}
          onPageSelect={setCurrentPage}
        />

        <EditorViewport
          page={currentPageData}
          pageCount={pages.length}
          currentPage={currentPage}
          zoom={zoom}
          tool={tool}
          annotations={annotations}
          selectedId={selectedId}
          pendingImage={pendingImage}
          onSelect={setSelectedId}
          onAddAnnotation={(annotation) => {
            setAnnotations((prev) => [...prev, annotation]);
            if (annotation.type === "text" || annotation.type === "image") {
              setSelectedId(annotation.id);
            }
          }}
          onUpdateAnnotation={(id, patch) => {
            setAnnotations((prev) =>
              prev.map((item) => (item.id === id ? ({ ...item, ...patch } as Annotation) : item)),
            );
          }}
          onDeleteAnnotation={(id) => {
            setAnnotations((prev) => prev.filter((item) => item.id !== id));
          }}
          onPageChange={setCurrentPage}
          onZoomChange={setZoom}
        />

        <EditSidebar isSaving={isSaving} onSave={handleSave} />
      </div>

      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleImagePick(e.target.files);
          e.target.value = "";
        }}
      />

      {error && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-foreground px-5 py-2.5 text-sm text-white shadow-lg">
          {error}
        </div>
      )}
    </div>
  );
}
