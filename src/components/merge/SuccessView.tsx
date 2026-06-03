"use client";

import { downloadBlob } from "@/lib/pdf/merge";

type SuccessViewProps = {
  mergedBlob: Blob;
  onBack: () => void;
  onStartOver: () => void;
};

export function SuccessView({ mergedBlob, onBack, onStartOver }: SuccessViewProps) {
  const handleDownload = () => {
    downloadBlob(mergedBlob, "merged.pdf");
  };

  return (
    <section className="animate-fade-up flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center px-4 pb-16">
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        PDFs have been merged!
      </h1>

      <div className="mt-10 flex items-center gap-4">
        <button
          type="button"
          onClick={onBack}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-foreground/80 text-white transition-colors hover:bg-foreground"
          aria-label="Go back"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
          </svg>
        </button>

        <button
          type="button"
          onClick={handleDownload}
          className="flex items-center gap-3 rounded-full bg-accent px-10 py-4 text-base font-semibold text-white shadow-lg shadow-accent/25 transition-all hover:bg-accent-hover"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
            <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
          </svg>
          Download merged PDF
        </button>
      </div>

      <button
        type="button"
        onClick={onStartOver}
        className="mt-8 text-sm font-medium text-muted underline-offset-4 hover:text-foreground hover:underline"
      >
        Merge more files
      </button>
    </section>
  );
}
