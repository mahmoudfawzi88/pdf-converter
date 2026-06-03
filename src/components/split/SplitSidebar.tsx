"use client";

import { clampPage } from "@/lib/pdf/split";
import type { PageRange, PagesExtractMode, SplitMode } from "@/types/pdf";

type SplitSidebarProps = {
  mode: SplitMode;
  onModeChange: (mode: SplitMode) => void;
  ranges: PageRange[];
  onRangesChange: (ranges: PageRange[]) => void;
  mergeRanges: boolean;
  onMergeRangesChange: (value: boolean) => void;
  extractMode: PagesExtractMode;
  onExtractModeChange: (mode: PagesExtractMode) => void;
  pagesInput: string;
  onPagesInputChange: (value: string) => void;
  pagesInputError: string | null;
  mergeExtractedPages: boolean;
  onMergeExtractedPagesChange: (value: boolean) => void;
  pageCount: number;
  selectedCount: number;
  isSplitting: boolean;
  onSplit: () => void;
};

function ModeTab({
  active,
  label,
  onClick,
  children,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex flex-1 flex-col items-center gap-1.5 rounded-lg px-2 py-3 transition-colors ${
        active ? "bg-workspace" : "hover:bg-workspace/60"
      }`}
    >
      {active && (
        <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[9px] text-white">
          ✓
        </span>
      )}
      <span className="text-foreground/80">{children}</span>
      <span className="text-[11px] font-medium text-muted">{label}</span>
    </button>
  );
}

function RangeIcon() {
  return (
    <svg viewBox="0 0 48 24" className="h-6 w-12" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="4" width="14" height="16" rx="1" />
      <rect x="32" y="4" width="14" height="16" rx="1" />
      <path d="M18 12h12" strokeDasharray="3 2" />
    </svg>
  );
}

function PagesIcon() {
  return (
    <svg viewBox="0 0 32 24" className="h-6 w-8" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="1" y="2" width="12" height="20" rx="1" />
      <rect x="10" y="4" width="12" height="20" rx="1" fill="white" />
      <rect x="19" y="6" width="12" height="20" rx="1" />
    </svg>
  );
}

export function SplitSidebar({
  mode,
  onModeChange,
  ranges,
  onRangesChange,
  mergeRanges,
  onMergeRangesChange,
  extractMode,
  onExtractModeChange,
  pagesInput,
  onPagesInputChange,
  pagesInputError,
  mergeExtractedPages,
  onMergeExtractedPagesChange,
  pageCount,
  selectedCount,
  isSplitting,
  onSplit,
}: SplitSidebarProps) {
  const updateRange = (id: string, field: "from" | "to", value: number) => {
    onRangesChange(
      ranges.map((range) => {
        if (range.id !== id) return range;
        const next = { ...range, [field]: clampPage(value, pageCount) };
        if (next.from > next.to) {
          if (field === "from") next.to = next.from;
          else next.from = next.to;
        }
        return next;
      }),
    );
  };

  const addRange = () => {
    onRangesChange([
      ...ranges,
      { id: crypto.randomUUID(), from: 1, to: pageCount },
    ]);
  };

  const removeRange = (id: string) => {
    if (ranges.length <= 1) return;
    onRangesChange(ranges.filter((r) => r.id !== id));
  };

  const pagesOutputCount =
    mergeExtractedPages || selectedCount <= 1 ? 1 : selectedCount;

  const outputCount =
    mode === "range"
      ? mergeRanges
        ? 1
        : ranges.length
      : pagesOutputCount;

  const canSplit =
    pageCount > 0 &&
    !isSplitting &&
    (mode === "range" ? ranges.length > 0 : selectedCount > 0 && !pagesInputError);

  return (
    <aside className="fixed bottom-0 left-0 right-0 z-40 flex max-h-[85vh] flex-col overflow-y-auto border-t border-border/60 bg-surface px-5 py-5 shadow-[0_-4px_24px_rgba(0,0,0,0.06)] md:bottom-auto md:left-auto md:right-0 md:top-16 md:h-[calc(100vh-4rem)] md:max-h-none md:w-80 md:border-l md:border-t-0 md:px-6 md:py-8 md:shadow-[-4px_0_24px_rgba(0,0,0,0.04)]">
      <h2 className="text-center text-2xl font-bold tracking-tight text-foreground md:text-left">
        Split
      </h2>

      <div className="mt-5 flex gap-1 rounded-xl border border-border/80 p-1">
        <ModeTab active={mode === "range"} label="Range" onClick={() => onModeChange("range")}>
          <RangeIcon />
        </ModeTab>
        <ModeTab active={mode === "pages"} label="Pages" onClick={() => onModeChange("pages")}>
          <PagesIcon />
        </ModeTab>
      </div>

      {mode === "range" ? (
        <div className="mt-6 space-y-5">
          {ranges.map((range, index) => (
            <div key={range.id} className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">Range {index + 1}</span>
                {ranges.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRange(range.id)}
                    className="text-xs text-muted hover:text-accent"
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1.5 block text-xs text-muted">from page</span>
                  <input
                    type="number"
                    min={1}
                    max={pageCount}
                    value={range.from}
                    onChange={(e) => updateRange(range.id, "from", Number(e.target.value))}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs text-muted">to</span>
                  <input
                    type="number"
                    min={1}
                    max={pageCount}
                    value={range.to}
                    onChange={(e) => updateRange(range.id, "to", Number(e.target.value))}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
                  />
                </label>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addRange}
            className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-accent/50 py-3 text-sm font-semibold text-accent transition-colors hover:border-accent hover:bg-accent/5"
          >
            <span className="text-lg leading-none">+</span>
            Add Range
          </button>

          <label className="flex cursor-pointer items-start gap-3 pt-1">
            <input
              type="checkbox"
              checked={mergeRanges}
              onChange={(e) => onMergeRangesChange(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-border accent-accent"
            />
            <span className="text-sm leading-snug text-foreground">
              Merge all ranges in one PDF file.
            </span>
          </label>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          <div>
            <p className="text-sm font-semibold text-foreground">Extract mode:</p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => onExtractModeChange("all")}
                className={`flex-1 rounded-lg border px-2 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                  extractMode === "all"
                    ? "border-accent text-accent"
                    : "border-border text-muted hover:border-border/80"
                }`}
              >
                Extract all pages
              </button>
              <button
                type="button"
                onClick={() => onExtractModeChange("select")}
                className={`flex-1 rounded-lg border px-2 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                  extractMode === "select"
                    ? "border-accent text-accent"
                    : "border-border text-muted hover:border-border/80"
                }`}
              >
                Select pages
              </button>
            </div>
          </div>

          {extractMode === "select" && (
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-foreground">
                Pages to extract:
              </span>
              <input
                type="text"
                value={pagesInput}
                onChange={(e) => onPagesInputChange(e.target.value)}
                placeholder="example: 1,5-8"
                className={`w-full rounded-lg border bg-surface px-3 py-2.5 text-sm outline-none focus:ring-2 ${
                  pagesInputError
                    ? "border-accent focus:border-accent focus:ring-accent/20"
                    : "border-border focus:border-accent focus:ring-accent/20"
                }`}
              />
            </label>
          )}

          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={mergeExtractedPages}
              onChange={(e) => onMergeExtractedPagesChange(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-border accent-accent"
            />
            <span className="text-sm leading-snug text-foreground">
              Merge extracted pages into one PDF file.
            </span>
          </label>

          <div className="rounded-lg bg-info-bg px-4 py-3">
            <div className="flex gap-3">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-info-text text-[11px] font-bold text-white">
                i
              </span>
              <p className="text-sm leading-relaxed text-info-text">
                {pagesInputError
                  ? pagesInputError
                  : extractMode === "all"
                    ? mergeExtractedPages
                      ? `All ${pageCount} pages will be merged into 1 PDF file.`
                      : `Selected pages will be converted into separate PDF files. ${pageCount} PDF${pageCount === 1 ? "" : "s"} will be created.`
                    : selectedCount > 0
                      ? mergeExtractedPages
                        ? `${selectedCount} page${selectedCount === 1 ? "" : "s"} will be merged into 1 PDF file.`
                        : `${selectedCount} page${selectedCount === 1 ? "" : "s"} selected. ${selectedCount} PDF${selectedCount === 1 ? "" : "s"} will be created.`
                      : "Type page numbers or click pages in the grid to select which ones to extract."}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 md:mt-auto">
        {outputCount > 0 && mode === "range" && (
          <p className="mb-3 text-center text-xs text-muted md:text-left">
            {mergeRanges
              ? "All ranges will be merged into 1 PDF."
              : `${outputCount} PDF${outputCount === 1 ? "" : "s"} will be created.`}
          </p>
        )}

        {mode === "pages" && selectedCount > 0 && !pagesInputError && (
          <p className="mb-3 text-center text-xs text-muted md:text-left">
            {mergeExtractedPages
              ? "Extracted pages will be merged into 1 PDF."
              : `${outputCount} PDF${outputCount === 1 ? "" : "s"} will be created.`}
          </p>
        )}

        <button
          type="button"
          onClick={onSplit}
          disabled={!canSplit}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-accent py-4 text-base font-semibold text-white shadow-lg shadow-accent/25 transition-all hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-muted/40 disabled:shadow-none"
        >
          {isSplitting ? (
            <>
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Splitting…
            </>
          ) : (
            <>
              Split PDF
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
                  <path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8-8-8z" />
                </svg>
              </span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
