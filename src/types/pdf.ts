export type PdfFileItem = {
  id: string;
  file: File;
  name: string;
  thumbnail?: string;
};

export type MergeStep = "upload" | "organize" | "success";

export type PdfPageItem = {
  pageNumber: number;
  thumbnail?: string;
};

export type PageRange = {
  id: string;
  from: number;
  to: number;
};

export type SplitMode = "range" | "pages";
export type PagesExtractMode = "all" | "select";
export type SplitStep = "upload" | "configure" | "success";

export type SplitResult = {
  name: string;
  blob: Blob;
};
