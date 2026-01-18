export type ViewportType = "desktop" | "tablet" | "mobile";

export interface ResponsiveValues {
  // Elements use percentages for everything
  width_pct: number;
  height_pct: number;
  x_pct: number;
  y_pct: number;
  
 // ✅ PHASE 2 CORE PROPERTIES
  layoutMode: "ordered" | "free"; // Determines which "Zone" it belongs to
  anchorRef: "section_top" | "flow_end"; // The reference point for Y calculation
}

export interface CanvasElement {
  id: string;
  type: "heading" | "paragraph" | "image" | "button" | "section";
  parentId: string | null; // Elements MUST have a parent section
  content?: string;
  responsive: Record<ViewportType, ResponsiveValues>;
  styles: Record<ViewportType, any>;
  zIndex: number; // For Semantic Z-Index logic (Phase 3)
}

export interface SectionProps {
  id: string;
  // Sections are 100% width, height is absolute
  height_px: Record<ViewportType, number>;
  displayMode: Record<ViewportType, "flex" | "free" | "grid">;
  elements: string[]; // List of element IDs
}

export interface EditorState {
  canvasWidth: Record<ViewportType, number>; // 1200, 768, 375
  sections: SectionProps[];
  elements: Record<string, CanvasElement>;
  selectedElementId: string | null;
  currentViewport: ViewportType;
}


