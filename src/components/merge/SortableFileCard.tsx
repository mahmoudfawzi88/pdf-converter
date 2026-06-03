"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { truncateFilename } from "@/lib/pdf/merge";
import type { PdfFileItem } from "@/types/pdf";

type SortableFileCardProps = {
  item: PdfFileItem;
  onRemove: (id: string) => void;
};

export function SortableFileCard({ item, onRemove }: SortableFileCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`group relative w-[148px] shrink-0 ${isDragging ? "z-20 opacity-90" : ""}`}
    >
      <div
        {...attributes}
        {...listeners}
        className={`cursor-grab overflow-hidden rounded-xl border bg-surface shadow-sm transition-shadow active:cursor-grabbing ${
          isDragging
            ? "border-accent shadow-lg shadow-accent/15"
            : "border-border/80 hover:shadow-md"
        }`}
      >
        <div className="flex h-[188px] items-center justify-center bg-workspace/50 p-3">
          {item.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.thumbnail}
              alt=""
              className="max-h-full max-w-full rounded object-contain shadow-sm"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded bg-surface">
              <svg viewBox="0 0 24 24" className="h-10 w-10 text-muted/40" fill="currentColor">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm-1 2 5 5h-5V4z" />
              </svg>
            </div>
          )}
        </div>
      </div>

      <p className="mt-2 truncate text-center text-xs text-muted" title={item.name}>
        {truncateFilename(item.name)}
      </p>

      <button
        type="button"
        onClick={() => onRemove(item.id)}
        className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-foreground/80 text-white opacity-0 shadow transition-opacity group-hover:opacity-100 hover:bg-foreground"
        aria-label={`Remove ${item.name}`}
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>
    </article>
  );
}
