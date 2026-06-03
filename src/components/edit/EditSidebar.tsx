"use client";

type EditSidebarProps = {
  isSaving: boolean;
  onSave: () => void;
};

export function EditSidebar({ isSaving, onSave }: EditSidebarProps) {
  return (
    <aside className="fixed bottom-0 left-0 right-0 z-40 border-t border-border/60 bg-surface px-5 py-5 shadow-[0_-4px_24px_rgba(0,0,0,0.06)] md:static md:w-72 md:shrink-0 md:border-l md:border-t-0 md:px-6 md:py-8 md:shadow-[-4px_0_24px_rgba(0,0,0,0.04)]">
      <h2 className="text-center text-2xl font-bold tracking-tight text-foreground md:text-left">
        Edit PDF
      </h2>

      <div className="mt-6 rounded-lg bg-info-bg px-4 py-3">
        <div className="flex gap-3">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-info-text text-[11px] font-bold text-white">
            i
          </span>
          <p className="text-sm leading-relaxed text-info-text">
            Use the toolbar to add text boxes, images, drawings, and shapes. Existing PDF text
            cannot be changed directly — add new text on top instead.
          </p>
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-muted md:text-left">
        Hand tool: drag to move around the page. Press Delete to remove a selected item.
      </p>

      <div className="mt-6 md:mt-auto">
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-accent py-4 text-base font-semibold text-white shadow-lg shadow-accent/25 transition-all hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-muted/40 disabled:shadow-none"
        >
          {isSaving ? (
            <>
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Saving…
            </>
          ) : (
            <>
              Save changes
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
