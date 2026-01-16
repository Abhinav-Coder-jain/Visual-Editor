export type ViewportType = "desktop" | "tablet" | "mobile";

export interface ResponsiveValue<T> {
  desktop: T;
  tablet: T; 
  mobile: T; 
}

export interface CanvasElement {
  id: string;
  type: string;
  x: ResponsiveValue<number>;
  y: ResponsiveValue<number>;
  width: ResponsiveValue<string>;
  height: ResponsiveValue<string>;
  zIndex: number;
  styles: ResponsiveValue<Record<string, any>>;
  parentId: string | null;
  childrenIds: string[];
  content?: string;
  // ✅ NEW: Viewport-specific visibility flags
  isHidden?: {
    desktop: boolean;
    tablet: boolean;
    mobile: boolean;
  };
}

export interface EditorState {
  elements: CanvasElement[];
  selectedElementId: string | null;
  currentViewport: ViewportType;
  viewportSettings: Record<string, { isEdited: boolean }>;
  canvasHeight: { desktop: number; tablet: number; mobile: number };
}