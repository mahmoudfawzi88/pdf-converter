export type EditTool = "hand" | "text" | "image" | "draw" | "shape";

export type ShapeKind = "rectangle" | "ellipse" | "line";

export type TextAnnotation = {
  id: string;
  type: "text";
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  fontSize: number;
  color: string;
};

export type ImageAnnotation = {
  id: string;
  type: "image";
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  dataUrl: string;
};

export type DrawAnnotation = {
  id: string;
  type: "draw";
  pageIndex: number;
  points: { x: number; y: number }[];
  color: string;
  strokeWidth: number;
};

export type ShapeAnnotation = {
  id: string;
  type: "shape";
  pageIndex: number;
  shape: ShapeKind;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  strokeWidth: number;
};

export type Annotation = TextAnnotation | ImageAnnotation | DrawAnnotation | ShapeAnnotation;

export type PageRender = {
  pageNumber: number;
  dataUrl: string;
  width: number;
  height: number;
  pdfWidth: number;
  pdfHeight: number;
};

export type EditStep = "upload" | "edit" | "success";
