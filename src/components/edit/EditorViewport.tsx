"use client";

import { useEffect, useRef, useState } from "react";
import type { Annotation, DrawAnnotation, EditTool, PageRender, ShapeAnnotation } from "@/types/edit";

type EditorViewportProps = {
  page: PageRender | null;
  pageCount: number;
  currentPage: number;
  zoom: number;
  tool: EditTool;
  annotations: Annotation[];
  selectedId: string | null;
  pendingImage: string | null;
  onSelect: (id: string | null) => void;
  onAddAnnotation: (annotation: Annotation) => void;
  onUpdateAnnotation: (id: string, patch: Partial<Annotation>) => void;
  onDeleteAnnotation: (id: string) => void;
  onPageChange: (page: number) => void;
  onZoomChange: (zoom: number) => void;
};

function getRelativePoint(
  event: React.MouseEvent,
  element: HTMLElement,
): { x: number; y: number } {
  const rect = element.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width,
    y: (event.clientY - rect.top) / rect.height,
  };
}

export function EditorViewport({
  page,
  pageCount,
  currentPage,
  zoom,
  tool,
  annotations,
  selectedId,
  pendingImage,
  onSelect,
  onAddAnnotation,
  onUpdateAnnotation,
  onDeleteAnnotation,
  onPageChange,
  onZoomChange,
}: EditorViewportProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const [panning, setPanning] = useState(false);
  const panStart = useRef({ x: 0, y: 0, scrollLeft: 0, scrollTop: 0 });
  const [drawing, setDrawing] = useState<DrawAnnotation | null>(null);
  const [shaping, setShaping] = useState<{ start: { x: number; y: number } } | null>(null);
  const [shapePreview, setShapePreview] = useState<ShapeAnnotation | null>(null);
  const [dragging, setDragging] = useState<{ id: string; offsetX: number; offsetY: number } | null>(
    null,
  );

  const pageAnnotations = annotations.filter((item) => item.pageIndex === currentPage - 1);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Delete" && selectedId) {
        onDeleteAnnotation(selectedId);
        onSelect(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onDeleteAnnotation, onSelect, selectedId]);

  const handlePanStart = (event: React.MouseEvent) => {
    if (tool !== "hand" || !scrollRef.current) return;
    setPanning(true);
    panStart.current = {
      x: event.clientX,
      y: event.clientY,
      scrollLeft: scrollRef.current.scrollLeft,
      scrollTop: scrollRef.current.scrollTop,
    };
  };

  const handlePanMove = (event: React.MouseEvent) => {
    if (!panning || !scrollRef.current) return;
    scrollRef.current.scrollLeft = panStart.current.scrollLeft - (event.clientX - panStart.current.x);
    scrollRef.current.scrollTop = panStart.current.scrollTop - (event.clientY - panStart.current.y);
  };

  const handlePanEnd = () => setPanning(false);

  const handlePageMouseDown = (event: React.MouseEvent) => {
    if (!pageRef.current || !page) return;

    if (tool === "hand") {
      handlePanStart(event);
      return;
    }

    const point = getRelativePoint(event, pageRef.current);

    if (tool === "text") {
      onAddAnnotation({
        id: crypto.randomUUID(),
        type: "text",
        pageIndex: currentPage - 1,
        x: Math.min(point.x, 0.85),
        y: Math.min(point.y, 0.9),
        width: 0.25,
        height: 0.06,
        text: "Text",
        fontSize: 14,
        color: "#111111",
      });
      return;
    }

    if (tool === "image" && pendingImage) {
      onAddAnnotation({
        id: crypto.randomUUID(),
        type: "image",
        pageIndex: currentPage - 1,
        x: Math.min(point.x, 0.75),
        y: Math.min(point.y, 0.75),
        width: 0.2,
        height: 0.2,
        dataUrl: pendingImage,
      });
      return;
    }

    if (tool === "draw") {
      setDrawing({
        id: crypto.randomUUID(),
        type: "draw",
        pageIndex: currentPage - 1,
        points: [point],
        color: "#e5322d",
        strokeWidth: 2.5,
      });
      return;
    }

    if (tool === "shape") {
      setShaping({ start: point });
      setShapePreview({
        id: "preview",
        type: "shape",
        pageIndex: currentPage - 1,
        shape: "rectangle",
        x: point.x,
        y: point.y,
        width: 0,
        height: 0,
        color: "#e5322d",
        strokeWidth: 2,
      });
    }
  };

  const handlePageMouseMove = (event: React.MouseEvent) => {
    if (panning) {
      handlePanMove(event);
      return;
    }

    if (!pageRef.current) return;
    const point = getRelativePoint(event, pageRef.current);

    if (dragging) {
      onUpdateAnnotation(dragging.id, {
        x: Math.min(Math.max(point.x - dragging.offsetX, 0), 0.95),
        y: Math.min(Math.max(point.y - dragging.offsetY, 0), 0.95),
      } as Partial<Annotation>);
      return;
    }

    if (drawing) {
      setDrawing({ ...drawing, points: [...drawing.points, point] });
      return;
    }

    if (shaping && shapePreview) {
      const x = Math.min(shaping.start.x, point.x);
      const y = Math.min(shaping.start.y, point.y);
      const width = Math.abs(point.x - shaping.start.x);
      const height = Math.abs(point.y - shaping.start.y);
      setShapePreview({ ...shapePreview, x, y, width, height });
    }
  };

  const handlePageMouseUp = () => {
    handlePanEnd();

    if (drawing && drawing.points.length > 1) {
      onAddAnnotation(drawing);
    }
    setDrawing(null);

    if (shapePreview && shapePreview.width > 0.01 && shapePreview.height > 0.01) {
      onAddAnnotation({ ...shapePreview, id: crypto.randomUUID() });
    }
    setShaping(null);
    setShapePreview(null);
    setDragging(null);
  };

  const displayWidth = page ? page.width * zoom : 0;
  const displayHeight = page ? page.height * zoom : 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-workspace">
      <div
        ref={scrollRef}
        className={`min-h-0 flex-1 overflow-auto p-6 pb-28 md:pb-6 ${tool === "hand" ? "cursor-grab" : ""} ${panning ? "cursor-grabbing" : ""}`}
        onMouseDown={tool === "hand" ? handlePanStart : undefined}
        onMouseMove={panning ? handlePanMove : undefined}
        onMouseUp={handlePanEnd}
        onMouseLeave={handlePanEnd}
      >
        <div className="mx-auto flex min-h-full items-start justify-center">
          {page && (
            <div
              ref={pageRef}
              className="relative shrink-0 bg-white shadow-lg"
              style={{ width: displayWidth, height: displayHeight }}
              onMouseDown={tool !== "hand" ? handlePageMouseDown : undefined}
              onMouseMove={tool !== "hand" ? handlePageMouseMove : undefined}
              onMouseUp={tool !== "hand" ? handlePageMouseUp : undefined}
              onMouseLeave={tool !== "hand" ? handlePageMouseUp : undefined}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={page.dataUrl}
                alt=""
                className="pointer-events-none block h-full w-full select-none"
                draggable={false}
              />

              <svg
                className="pointer-events-none absolute inset-0 h-full w-full"
                viewBox="0 0 1 1"
                preserveAspectRatio="none"
              >
                {pageAnnotations
                  .filter((item) => item.type === "draw")
                  .map((item) => (
                    <polyline
                      key={item.id}
                      fill="none"
                      stroke={item.color}
                      strokeWidth={item.strokeWidth / 400}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={item.points.map((p) => `${p.x},${p.y}`).join(" ")}
                    />
                  ))}
                {drawing && (
                  <polyline
                    fill="none"
                    stroke={drawing.color}
                    strokeWidth={drawing.strokeWidth / 400}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={drawing.points.map((p) => `${p.x},${p.y}`).join(" ")}
                  />
                )}
                {pageAnnotations
                  .filter((item) => item.type === "shape")
                  .map((item) =>
                    item.shape === "rectangle" ? (
                      <rect
                        key={item.id}
                        x={item.x}
                        y={item.y}
                        width={item.width}
                        height={item.height}
                        fill="none"
                        stroke={item.color}
                        strokeWidth={item.strokeWidth / 400}
                      />
                    ) : item.shape === "ellipse" ? (
                      <ellipse
                        key={item.id}
                        cx={item.x + item.width / 2}
                        cy={item.y + item.height / 2}
                        rx={item.width / 2}
                        ry={item.height / 2}
                        fill="none"
                        stroke={item.color}
                        strokeWidth={item.strokeWidth / 400}
                      />
                    ) : (
                      <line
                        key={item.id}
                        x1={item.x}
                        y1={item.y + item.height}
                        x2={item.x + item.width}
                        y2={item.y}
                        stroke={item.color}
                        strokeWidth={item.strokeWidth / 400}
                      />
                    ),
                  )}
                {shapePreview && shapePreview.width > 0 && (
                  <rect
                    x={shapePreview.x}
                    y={shapePreview.y}
                    width={shapePreview.width}
                    height={shapePreview.height}
                    fill="none"
                    stroke={shapePreview.color}
                    strokeWidth={shapePreview.strokeWidth / 400}
                  />
                )}
              </svg>

              {pageAnnotations.map((item) => {
                if (item.type === "text") {
                  return (
                    <div
                      key={item.id}
                      className={`absolute border bg-white/80 px-1 ${
                        selectedId === item.id ? "border-accent ring-2 ring-accent/20" : "border-transparent"
                      }`}
                      style={{
                        left: `${item.x * 100}%`,
                        top: `${item.y * 100}%`,
                        width: `${item.width * 100}%`,
                        minHeight: `${item.height * 100}%`,
                        fontSize: `${item.fontSize * zoom}px`,
                        color: item.color,
                      }}
                      onMouseDown={(event) => {
                        event.stopPropagation();
                        onSelect(item.id);
                        if (!pageRef.current) return;
                        const point = getRelativePoint(event, pageRef.current);
                        setDragging({
                          id: item.id,
                          offsetX: point.x - item.x,
                          offsetY: point.y - item.y,
                        });
                      }}
                    >
                      <textarea
                        value={item.text}
                        onChange={(event) =>
                          onUpdateAnnotation(item.id, { text: event.target.value } as Partial<Annotation>)
                        }
                        className="h-full w-full resize-none bg-transparent outline-none"
                        rows={2}
                      />
                    </div>
                  );
                }

                if (item.type === "image") {
                  return (
                    <div
                      key={item.id}
                      className={`absolute ${selectedId === item.id ? "ring-2 ring-accent" : ""}`}
                      style={{
                        left: `${item.x * 100}%`,
                        top: `${item.y * 100}%`,
                        width: `${item.width * 100}%`,
                        height: `${item.height * 100}%`,
                      }}
                      onMouseDown={(event) => {
                        event.stopPropagation();
                        onSelect(item.id);
                        if (!pageRef.current) return;
                        const point = getRelativePoint(event, pageRef.current);
                        setDragging({
                          id: item.id,
                          offsetX: point.x - item.x,
                          offsetY: point.y - item.y,
                        });
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.dataUrl} alt="" className="h-full w-full object-contain" draggable={false} />
                    </div>
                  );
                }

                return null;
              })}
            </div>
          )}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-center gap-4 border-t border-border/60 bg-surface/95 px-4 py-3 backdrop-blur md:static md:border-t md:bg-surface/80">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1}
          className="flex h-9 w-9 items-center justify-center rounded-full text-foreground/70 hover:bg-workspace disabled:opacity-40"
        >
          ↑
        </button>
        <span className="min-w-16 text-center text-sm text-muted">
          {currentPage} / {pageCount}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(Math.min(pageCount, currentPage + 1))}
          disabled={currentPage >= pageCount}
          className="flex h-9 w-9 items-center justify-center rounded-full text-foreground/70 hover:bg-workspace disabled:opacity-40"
        >
          ↓
        </button>

        <div className="ml-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onZoomChange(Math.max(0.5, zoom - 0.1))}
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-workspace"
          >
            −
          </button>
          <span className="w-12 text-center text-sm text-muted">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            onClick={() => onZoomChange(Math.min(2, zoom + 0.1))}
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-workspace"
          >
            +
          </button>
        </div>
      </div>
    </div>
  );
}
