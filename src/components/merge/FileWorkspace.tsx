"use client";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { useCallback, useRef, useState } from "react";
import { SortableFileCard } from "./SortableFileCard";
import type { PdfFileItem } from "@/types/pdf";

type FileWorkspaceProps = {
  files: PdfFileItem[];
  onReorder: (files: PdfFileItem[]) => void;
  onAddFiles: (files: File[]) => void;
  onRemove: (id: string) => void;
  onSortAlphabetically: () => void;
};

export function FileWorkspace({
  files,
  onReorder,
  onAddFiles,
  onRemove,
  onSortAlphabetically,
}: FileWorkspaceProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const oldIndex = files.findIndex((f) => f.id === active.id);
      const newIndex = files.findIndex((f) => f.id === over.id);
      onReorder(arrayMove(files, oldIndex, newIndex));
    },
    [files, onReorder],
  );

  const handleIncomingFiles = useCallback(
    (list: FileList | null) => {
      if (!list?.length) return;
      const pdfs = Array.from(list).filter(
        (f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"),
      );
      if (pdfs.length) onAddFiles(pdfs);
    },
    [onAddFiles],
  );

  return (
    <section
      className="relative min-h-[calc(100vh-4rem)] bg-workspace"
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node)) return;
        setDragOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        handleIncomingFiles(e.dataTransfer.files);
      }}
    >
      <div
        className={`min-h-[calc(100vh-4rem)] px-4 py-10 pb-36 transition-colors sm:px-8 md:pb-10 md:pr-72 ${
          dragOver ? "bg-accent/5" : ""
        }`}
      >
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={files.map((f) => f.id)} strategy={rectSortingStrategy}>
            <div className="mx-auto flex max-w-5xl flex-wrap justify-center gap-6">
              {files.map((item) => (
                <SortableFileCard key={item.id} item={item} onRemove={onRemove} />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        {dragOver && (
          <p className="pointer-events-none mt-8 text-center text-sm font-medium text-accent">
            Drop PDFs to add them
          </p>
        )}
      </div>

      <div className="fixed bottom-28 right-4 z-30 flex flex-col gap-3 md:bottom-auto md:right-[280px] md:top-1/2 md:-translate-y-1/2">
        <div className="relative">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-2xl font-light text-white shadow-lg shadow-accent/30 transition-transform hover:scale-105 hover:bg-accent-hover"
            aria-label="Add more PDF files"
          >
            +
          </button>
          <span className="absolute -left-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-bold text-white">
            {files.length}
          </span>
        </div>

        <button
          type="button"
          onClick={onSortAlphabetically}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-surface text-xs font-bold text-foreground shadow-md transition-transform hover:scale-105"
          title="Sort alphabetically"
          aria-label="Sort alphabetically"
        >
          A<br />Z
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        className="hidden"
        onChange={(e) => {
          handleIncomingFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </section>
  );
}
