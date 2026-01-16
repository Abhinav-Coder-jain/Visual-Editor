export type ViewportType = "desktop" | "tablet" | "mobile";

export interface ResponsiveValue<T> {
  desktop: T;
  tablet?: T; // Optional: If not set, it inherits from Desktop
  mobile?: T; // Optional: If not set, it inherits from Tablet/Desktop
}

export interface CanvasElement {
  id: string;
  type: string;
  // Responsive coordinates and dimensions
  x: ResponsiveValue<number>;
  y: ResponsiveValue<number>;
  width: ResponsiveValue<string>;
  height: ResponsiveValue<string>;
  zIndex: number;
  
  // Responsive Styles (e.g., fontSize can be different on mobile)
  styles: ResponsiveValue<Record<string, any>>;
  
  // Hierarchy
  parentId: string | null; // null for canvas, or ID of a Section
  childrenIds: string[];
  
  content?: string;
}

export interface EditorState {
  elements: CanvasElement[];
  selectedElementId: string | null;
  currentViewport: ViewportType;
}