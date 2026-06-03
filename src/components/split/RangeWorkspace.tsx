"use client";

import type { PageRange, PdfPageItem } from "@/types/pdf";

type RangeWorkspaceProps = {
  ranges: PageRange[];
  pages: PdfPageItem[];
};

function PageThumb({ page, label }: { page: PdfPageItem; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="flex h-[160px] w-[118px] items-center justify-center overflow-hidden rounded-lg border border-border/80 bg-surface p-2 shadow-sm">
        {page.thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={page.thumbnail} alt="" className="max-h-full max-w-full object-contain" />
        ) : (
          <svg viewBox="0 0 24 24" className="h-8 w-8 text-muted/40" fill="currentColor">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm-1 2 5 5h-5V4z" />
          </svg>
        )}
      </div>
      <span className="mt-2 text-sm text-muted">{label}</span>
    </div>
  );
}

export function RangeWorkspace({ ranges, pages }: RangeWorkspaceProps) {
  return (
    <section className="min-h-[calc(100vh-4rem)] bg-workspace px-4 py-8 pb-36 md:px-8 md:pb-10 md:pr-80">
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
        {ranges.map((range, index) => {
          const fromPage = pages.find((p) => p.pageNumber === range.from);
          const toPage = pages.find((p) => p.pageNumber === range.to);
          const showEllipsis = range.to - range.from > 1;

          return (
            <div
              key={range.id}
              className="rounded-xl border-2 border-dashed border-border bg-surface/50 px-6 py-8"
            >
              <p className="mb-6 text-center text-sm font-semibold text-muted">
                Range {index + 1}
              </p>

              <div className="flex items-center justify-center gap-6">
                {fromPage && <PageThumb page={fromPage} label={String(range.from)} />}

                {showEllipsis && (
                  <span className="pb-6 text-2xl font-bold tracking-widest text-muted/50">
                    ···
                  </span>
                )}

                {range.to !== range.from && toPage && (
                  <PageThumb page={toPage} label={String(range.to)} />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
