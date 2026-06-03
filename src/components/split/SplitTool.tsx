"use client";

import { useCallback, useState } from "react";
import { SinglePdfUpload } from "@/components/shared/SinglePdfUpload";
import { PagesWorkspace } from "./PagesWorkspace";
import { RangeWorkspace } from "./RangeWorkspace";
import { SplitSidebar } from "./SplitSidebar";
import { SplitSuccessView } from "./SplitSuccessView";
import { extractPages, formatPageSelection, parsePageSelection, splitByRanges, validateRanges } from "@/lib/pdf/split";
import { getPdfPageCount, renderAllPageThumbnails } from "@/lib/pdf/thumbnail";
import type {
  PageRange,
  PagesExtractMode,
  PdfPageItem,
  SplitMode,
  SplitResult,
  SplitStep,
} from "@/types/pdf";

export function SplitTool() {
  const [step, setStep] = useState<SplitStep>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [pages, setPages] = useState<PdfPageItem[]>([]);
  const [loadingProgress, setLoadingProgress] = useState<number | null>(null);
  const [mode, setMode] = useState<SplitMode>("range");
  const [ranges, setRanges] = useState<PageRange[]>([]);
  const [mergeRanges, setMergeRanges] = useState(false);
  const [extractMode, setExtractMode] = useState<PagesExtractMode>("all");
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());
  const [pagesInput, setPagesInput] = useState("");
  const [pagesInputError, setPagesInputError] = useState<string | null>(null);
  const [mergeExtractedPages, setMergeExtractedPages] = useState(false);
  const [results, setResults] = useState<SplitResult[]>([]);
  const [isSplitting, setIsSplitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFile = useCallback(async (incoming: File) => {
    setError(null);
    setLoadingProgress(0);

    let count: number;
    try {
      count = await getPdfPageCount(incoming);
      if (count < 1) throw new Error("PDF has no pages");
    } catch {
      setError("Could not read this PDF. Please try another file.");
      setLoadingProgress(null);
      return;
    }

    setFile(incoming);
    setPageCount(count);
    setRanges([{ id: crypto.randomUUID(), from: 1, to: count }]);
    setSelectedPages(new Set(Array.from({ length: count }, (_, i) => i + 1)));
    setPagesInput("");
    setPagesInputError(null);
    setMergeExtractedPages(false);
    setPages(Array.from({ length: count }, (_, i) => ({ pageNumber: i + 1 })));
    setStep("configure");

    try {
      const thumbnails = await renderAllPageThumbnails(incoming, (loaded, total) => {
        setLoadingProgress(Math.round((loaded / total) * 100));
      });

      setPages(
        thumbnails.map((thumbnail, index) => ({
          pageNumber: index + 1,
          thumbnail,
        })),
      );
    } finally {
      setLoadingProgress(null);
    }
  }, []);

  const applyPageSelection = useCallback(
    (pageNumbers: number[], updateInput = true) => {
      setSelectedPages(new Set(pageNumbers));
      setPagesInputError(null);
      if (updateInput) {
        setPagesInput(formatPageSelection(pageNumbers));
      }
    },
    [],
  );

  const handleExtractModeChange = useCallback(
    (next: PagesExtractMode) => {
      setExtractMode(next);
      if (next === "all") {
        applyPageSelection(Array.from({ length: pageCount }, (_, i) => i + 1), false);
        setPagesInput("");
        setPagesInputError(null);
      } else {
        applyPageSelection([], true);
      }
    },
    [applyPageSelection, pageCount],
  );

  const handlePagesInputChange = useCallback(
    (value: string) => {
      setPagesInput(value);

      if (!value.trim()) {
        setSelectedPages(new Set());
        setPagesInputError(null);
        return;
      }

      const parsed = parsePageSelection(value, pageCount);
      if ("error" in parsed) {
        setPagesInputError(parsed.error);
        return;
      }

      setPagesInputError(null);
      setSelectedPages(new Set(parsed.pages));
    },
    [pageCount],
  );

  const togglePage = useCallback(
    (pageNumber: number) => {
      setSelectedPages((prev) => {
        const next = new Set(prev);
        if (next.has(pageNumber)) next.delete(pageNumber);
        else next.add(pageNumber);

        const sorted = [...next].sort((a, b) => a - b);
        setPagesInput(formatPageSelection(sorted));
        setPagesInputError(null);
        return next;
      });
    },
    [],
  );

  const handleSplit = useCallback(async () => {
    if (!file) return;
    setIsSplitting(true);
    setError(null);

    try {
      let output: { name: string; bytes: Uint8Array }[];

      if (mode === "range") {
        const validationError = validateRanges(ranges, pageCount);
        if (validationError) {
          setError(validationError);
          return;
        }
        output = await splitByRanges(
          file,
          ranges.map((r) => ({ from: r.from, to: r.to })),
          mergeRanges,
        );
      } else {
        const pageNumbers = [...selectedPages].sort((a, b) => a - b);
        if (!pageNumbers.length) {
          setError("Select at least one page to extract.");
          return;
        }
        if (pagesInputError) {
          setError(pagesInputError);
          return;
        }
        output = await extractPages(file, pageNumbers, mergeExtractedPages);
      }

      setResults(
        output.map((item) => ({
          name: item.name,
          blob: new Blob([item.bytes as BlobPart], { type: "application/pdf" }),
        })),
      );
      setStep("success");
    } catch {
      setError("Something went wrong while splitting. Please try again.");
    } finally {
      setIsSplitting(false);
    }
  }, [file, mergeExtractedPages, mergeRanges, mode, pageCount, pagesInputError, ranges, selectedPages]);

  const handleStartOver = useCallback(() => {
    setStep("upload");
    setFile(null);
    setPageCount(0);
    setPages([]);
    setRanges([]);
    setResults([]);
    setError(null);
    setMode("range");
    setMergeRanges(false);
    setExtractMode("all");
    setSelectedPages(new Set());
    setPagesInput("");
    setPagesInputError(null);
    setMergeExtractedPages(false);
  }, []);

  if (step === "upload") {
    return (
      <>
        <SinglePdfUpload
          title="Split PDF file"
          description="Separate one page or a whole set for easy conversion into independent PDF files."
          onFileSelected={loadFile}
        />
        {error && (
          <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-foreground px-5 py-2.5 text-sm text-white shadow-lg">
            {error}
          </div>
        )}
      </>
    );
  }

  if (step === "success" && results.length) {
    return (
      <SplitSuccessView
        results={results}
        onBack={() => setStep("configure")}
        onStartOver={handleStartOver}
      />
    );
  }

  return (
    <>
      {loadingProgress !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="rounded-2xl bg-surface px-8 py-6 text-center shadow-xl">
            <span className="mx-auto block h-8 w-8 animate-spin rounded-full border-2 border-accent/30 border-t-accent" />
            <p className="mt-4 text-sm font-medium text-foreground">Loading pages… {loadingProgress}%</p>
          </div>
        </div>
      )}

      {mode === "range" ? (
        <RangeWorkspace ranges={ranges} pages={pages} />
      ) : (
        <PagesWorkspace
          pages={pages}
          selectedPages={selectedPages}
          selectable={extractMode === "select"}
          onTogglePage={togglePage}
        />
      )}

      <SplitSidebar
        mode={mode}
        onModeChange={setMode}
        ranges={ranges}
        onRangesChange={setRanges}
        mergeRanges={mergeRanges}
        onMergeRangesChange={setMergeRanges}
        extractMode={extractMode}
        onExtractModeChange={handleExtractModeChange}
        pagesInput={pagesInput}
        onPagesInputChange={handlePagesInputChange}
        pagesInputError={pagesInputError}
        mergeExtractedPages={mergeExtractedPages}
        onMergeExtractedPagesChange={setMergeExtractedPages}
        pageCount={pageCount}
        selectedCount={selectedPages.size}
        isSplitting={isSplitting}
        onSplit={handleSplit}
      />

      {error && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-foreground px-5 py-2.5 text-sm text-white shadow-lg">
          {error}
        </div>
      )}
    </>
  );
}
