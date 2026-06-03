"use client";

type MergeSidebarProps = {
  fileCount: number;
  isMerging: boolean;
  onMerge: () => void;
};

export function MergeSidebar({ fileCount, isMerging, onMerge }: MergeSidebarProps) {
  const canMerge = fileCount >= 2 && !isMerging;

  return (
    <aside className="fixed bottom-0 left-0 right-0 z-40 flex flex-col border-t border-border/60 bg-surface px-5 py-5 shadow-[0_-4px_24px_rgba(0,0,0,0.06)] md:bottom-auto md:left-auto md:right-0 md:top-16 md:h-[calc(100vh-4rem)] md:w-72 md:border-l md:border-t-0 md:px-6 md:py-8 md:shadow-[-4px_0_24px_rgba(0,0,0,0.04)]">
      <h2 className="hidden text-2xl font-bold tracking-tight text-foreground md:block">Merge PDF</h2>

      <div className="hidden rounded-lg bg-info-bg px-4 py-3 md:mt-6 md:block">
        <div className="flex gap-3">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-info-text text-[11px] font-bold text-white">
            i
          </span>
          <p className="text-sm leading-relaxed text-info-text">
            To change the order of your PDFs, drag and drop the files as you want.
          </p>
        </div>
      </div>

      <p className="mb-3 text-center text-sm text-muted md:mb-0 md:mt-6 md:text-left">
        {fileCount === 0
          ? "Add at least 2 PDF files to merge."
          : fileCount === 1
            ? "Add one more PDF to merge."
            : `${fileCount} files ready to merge.`}
      </p>

      <div className="md:mt-auto">
        <button
          type="button"
          onClick={onMerge}
          disabled={!canMerge}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-accent py-4 text-base font-semibold text-white shadow-lg shadow-accent/25 transition-all hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-muted/40 disabled:shadow-none"
        >
          {isMerging ? (
            <>
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Merging…
            </>
          ) : (
            <>
              Merge PDF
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
