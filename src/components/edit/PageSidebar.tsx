"use client";

type PageSidebarProps = {
  thumbnails: { pageNumber: number; dataUrl: string }[];
  currentPage: number;
  onPageSelect: (page: number) => void;
};

export function PageSidebar({ thumbnails, currentPage, onPageSelect }: PageSidebarProps) {
  return (
    <aside className="hidden w-28 shrink-0 overflow-y-auto border-r border-border/60 bg-workspace/60 p-3 md:block lg:w-32">
      <div className="flex flex-col gap-3">
        {thumbnails.map((thumb) => {
          const active = thumb.pageNumber === currentPage;
          return (
            <button
              key={thumb.pageNumber}
              type="button"
              onClick={() => onPageSelect(thumb.pageNumber)}
              className={`overflow-hidden rounded-lg border bg-surface transition-all ${
                active
                  ? "border-accent ring-2 ring-accent/25 shadow-md"
                  : "border-border/80 hover:border-accent/40"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={thumb.dataUrl} alt="" className="w-full object-contain" />
              <span className="block py-1 text-center text-xs text-muted">{thumb.pageNumber}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
