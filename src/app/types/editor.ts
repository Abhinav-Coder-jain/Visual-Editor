export type ViewportType = "desktop" | "tablet" | "mobile";

export interface ResponsiveValues {
  // Elements use percentages for "Liquid" scaling
  width_pct: number;
  height_pct: number;
  x_pct: number;
  y_pct: number;
  
  // Determines which "Breathing Zone" the element occupies
  mode: "ordered" | "free"; 
  
  // The reference point for Y calculation in Liquid physics
  anchorRef: "section_origin" | "flow_end"; 
}

export interface CanvasElement {
  id: string;
  // ✅ Expanded types to support the restored Sidebar Library
  type: 
    | "heading" | "paragraph" | "image" | "video" 
    | "button-primary" | "button-secondary" | "anchor"
    | "navbar" | "footer" | "card" | "pricing";
    
  parentId: string | null; 
  content?: string;
  
  // ✅ STATE DEEP-NESTING: Full viewport-specific coordinate data
  responsive: Record<ViewportType, ResponsiveValues>;
  
  // ✅ STATE DEEP-NESTING: Full viewport-specific visual styles
  styles: Record<ViewportType, Record<string, any>>;
  
  zIndex: number; 
}

export interface SectionProps {
  id: string;
  // ✅ LINEAR ASPECT SCALING: Absolute heights per device
  height_px: Record<ViewportType, number>;
  
  // ✅ INDEPENDENT PHYSICS: Display engine per device
  displayMode: Record<ViewportType, "flex" | "free" | "grid">;
  
  // ✅ INDEPENDENT STYLES: Section-level backgrounds and spacing
  styles: Record<ViewportType, Record<string, any>>;
  
  elements: string[]; 
}

export interface EditorState {
  // Viewport width definitions for coordinate calculations
  canvasWidth: Record<ViewportType, number>; 
  sections: SectionProps[];
  elements: Record<string, CanvasElement>;
  selectedElementId: string | null;
  currentViewport: ViewportType;
  isPreviewMode: boolean;
}