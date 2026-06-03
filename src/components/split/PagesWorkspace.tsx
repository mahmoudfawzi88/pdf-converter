"use client";

import type { PdfPageItem } from "@/types/pdf";

type PagesWorkspaceProps = {
  pages: PdfPageItem[];
  selectedPages: Set<number>;
  selectable: boolean;
  onTogglePage: (pageNumber: number) => void;
};

export function PagesWorkspace({
  pages,
  selectedPages,
  selectable,
  onTogglePage,
}: PagesWorkspaceProps) {
  return (
    <section className="min-h-[calc(100vh-4rem)] bg-workspace px-4 py-8 pb-36 md:px-8 md:pb-10 md:pr-80">
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        {pages.map((page) => {
          const selected = selectedPages.has(page.pageNumber);

          return (
            <button
              key={page.pageNumber}
              type="button"
              onClick={() => selectable && onTogglePage(page.pageNumber)}
              disabled={!selectable}
              className={`group relative text-left transition-transform ${
                selectable ? "cursor-pointer hover:scale-[1.02]" : "cursor-default"
              }`}
            >
              <div
                className={`relative overflow-hidden rounded-xl border bg-surface shadow-sm transition-shadow ${
                  selected
                    ? selectable
                      ? "border-accent shadow-md ring-1 ring-accent/30"
                      : "border-accent/40 shadow-md"
                    : "border-border/80"
                }`}
              >
                {selected && (
                  <span className="absolute left-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow">
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                )}

                <div className="flex h-[180px] items-center justify-center bg-workspace/40 p-3">
                  {page.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={page.thumbnail}
                      alt=""
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <svg viewBox="0 0 24 24" className="h-8 w-8 text-muted/40" fill="currentColor">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm-1 2 5 5h-5V4z" />
                    </svg>
                  )}
                </div>
              </div>

              <p className="mt-2 text-center text-sm text-muted">{page.pageNumber}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
