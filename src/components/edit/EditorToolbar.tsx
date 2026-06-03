"use client";

import type { EditTool } from "@/types/edit";

const tools: { id: EditTool; label: string; icon: React.ReactNode }[] = [
  {
    id: "hand",
    label: "Hand",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
        <path d="M9 11.24V7.5a2.5 2.5 0 0 1 5 0v3.74c1.21-.81 2-2.18 2-3.74C16 5.01 13.99 3 11.5 3S7 5.01 7 7.5c0 1.56.79 2.93 2 3.74zm9.84 4.63-4.54-2.26c-.17-.07-.35-.11-.54-.11H13v-6c0-.83-.67-1.5-1.5-1.5S10 6.67 10 7.5v10.74l-3.43-.72c-.08-.01-.15-.03-.24-.03-.31 0-.59.13-.79.33l-.79.8 4.94 4.94c.27.27.65.44 1.06.44h6.79c.75 0 1.33-.55 1.44-1.28l.75-5.27c.01-.07.02-.14.02-.2 0-.62-.38-1.16-.91-1.38z" />
      </svg>
    ),
  },
  {
    id: "text",
    label: "Text",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
        <path d="M5 4v3h5.5v12h3V7H19V4H5z" />
      </svg>
    ),
  },
  {
    id: "image",
    label: "Image",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
        <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
      </svg>
    ),
  },
  {
    id: "draw",
    label: "Draw",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
        <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1.003 1.003 0 0 0 0-1.42l-2.34-2.34a1.003 1.003 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.84-1.82z" />
      </svg>
    ),
  },
  {
    id: "shape",
    label: "Shape",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="8" cy="8" r="5" />
        <rect x="12" y="11" width="9" height="9" rx="1" />
      </svg>
    ),
  },
];

type EditorToolbarProps = {
  activeTool: EditTool;
  onToolChange: (tool: EditTool) => void;
};

export function EditorToolbar({ activeTool, onToolChange }: EditorToolbarProps) {
  return (
    <div className="flex items-center justify-center border-b border-border/60 bg-surface px-4 py-2">
      <div className="flex items-center gap-1 rounded-xl border border-border/80 bg-background p-1 shadow-sm">
        {tools.map((tool) => (
          <button
            key={tool.id}
            type="button"
            title={tool.label}
            onClick={() => onToolChange(tool.id)}
            className={`flex h-10 w-10 items-center justify-center rounded-lg transition-colors ${
              activeTool === tool.id
                ? "bg-accent text-white shadow-sm"
                : "text-foreground/70 hover:bg-workspace hover:text-foreground"
            }`}
          >
            {tool.icon}
          </button>
        ))}
      </div>
    </div>
  );
}
