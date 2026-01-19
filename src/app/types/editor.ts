export type ViewportType = "desktop" | "tablet" | "mobile";

export interface ResponsiveValues {
  width_pct: number;
  height_pct: number;
  x_pct: number;
  y_pct: number;
  mode: "ordered" | "free"; 
  anchorRef: "section_origin" | "flow_end"; // Relative reference points
}

export interface CanvasElement {
  id: string;
  type: "heading" | "paragraph" | "image" | "video" | "button-primary" | "button-secondary" | "anchor" | "navbar" | "footer" | "card" | "pricing";
  parentId: string | null; 
  content?: string;
  responsive: Record<ViewportType, ResponsiveValues>;
  styles: Record<ViewportType, Record<string, any>>; // Full CSS properties per VP
  zIndex: number; 
}

export interface SectionProps {
  id: string;
  height_px: Record<ViewportType, number>; // Absolute anchor
  displayMode: Record<ViewportType, "flex" | "free" | "grid">;
  styles: Record<ViewportType, Record<string, any>>;
  elements: string[]; 
}

export interface EditorState {
  canvasWidth: Record<ViewportType, number>; 
  sections: SectionProps[];
  elements: Record<string, CanvasElement>;
  selectedElementId: string | null;
  currentViewport: ViewportType;
  isPreviewMode: boolean;
  isInteracting: boolean; // Viewport Guard flag
}