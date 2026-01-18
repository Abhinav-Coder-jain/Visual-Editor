"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { temporal } from "zundo";
import { v4 as uuidv4 } from 'uuid';
import { EditorState, CanvasElement, ViewportType } from "../types/editor";
import { calculatePercentage } from "../utils/coords";

interface EditorActions {
  setViewport: (viewport: ViewportType) => void;
  selectElement: (id: string | null) => void;
  addSection: (mode: "flex" | "free") => void;
  addElementToSection: (sectionId: string, type: string, x: number, y: number) => void;
  updateSectionHeight: (id: string, height: number) => void;
  updateSectionDisplay: (id: string, mode: "flex" | "grid") => void;
  updateStyles: (id: string, newStyles: Record<string, any>) => void;
  updateContent: (id: string, content: string) => void;
  updateElementPosition: (id: string, x_pct: number, y_pct: number) => void;
  toggleLayoutMode: (id: string) => void;
  reorderElement: (id: string, direction: "up" | "down") => void;
  reorderSection: (id: string, direction: "up" | "down") => void;
  removeElement: (id: string) => void;
  removeSection: (id: string) => void;
  isPreviewMode: boolean;
  togglePreviewMode: () => void;
  undo: () => void;
  redo: () => void;
  exportProject: () => void;
  updateElementDimensions: (id: string, width_pct: number, height_pct: number) => void;
}

export const useEditorStore = create<EditorState & EditorActions>()(
  temporal(
    persist(
      (set, get) => ({
        elements: {},
        sections: [],
        selectedElementId: null,
        currentViewport: "desktop",
        canvasWidth: { desktop: 1200, tablet: 768, mobile: 375 },
        isPreviewMode: false,

        undo: () => (get() as any).temporal.getState().undo(),
        redo: () => (get() as any).temporal.getState().redo(),
        setViewport: (v) => set({ currentViewport: v }),
        selectElement: (id) => set({ selectedElementId: id }),
        togglePreviewMode: () => set((s) => ({ isPreviewMode: !s.isPreviewMode, selectedElementId: null })),

        updateElementDimensions: (id, width_pct, height_pct) => {
          const { currentViewport, elements, sections } = get();
          const el = elements[id];
          const section = sections.find(s => s.id === el?.parentId);
          if (!el || !section) return;

          const behavior = section.styles?.[currentViewport]?.flowOverflowBehavior || "scroll";
          const orderedZone = document.getElementById(el.parentId!)?.querySelector('.ordered-zone') as HTMLElement;

          // ✅ Preserve Phase 3 Predictive Resize Gatekeeper
          if (behavior === "scroll" && orderedZone && el.responsive[currentViewport].mode === "ordered") {
            const sectionHeight = section.height_px[currentViewport];
            const limit = sectionHeight * 0.9;
            
            if (orderedZone.offsetHeight >= limit - 5 && height_pct > el.responsive[currentViewport].height_pct) {
              set((state) => ({
                elements: {
                  ...state.elements,
                  [id]: {
                    ...state.elements[id],
                    responsive: {
                      ...state.elements[id].responsive,
                      [currentViewport]: { 
                        ...state.elements[id].responsive[currentViewport], 
                        width_pct: Math.max(5, Math.min(width_pct, 100))
                      }
                    }
                  }
                }
              }));
              return;
            }
          }

          set((state) => ({
            elements: {
              ...state.elements,
              [id]: {
                ...state.elements[id],
                responsive: {
                  ...state.elements[id].responsive,
                  [currentViewport]: { 
                    ...state.elements[id].responsive[currentViewport], 
                    width_pct: Math.max(5, Math.min(width_pct, 100)),
                    height_pct: Math.max(5, height_pct) 
                  }
                }
              }
            }
          }));
        },

        addSection: (mode) => {
          const id = uuidv4();
          set((state) => ({
            sections: [...state.sections, {
              id,
              // ✅ LINEAR ASPECT SCALING: Automatic proportional heights
              height_px: { 
                desktop: 600, 
                tablet: 450, 
                mobile: 800  
              },
              displayMode: {
                desktop: "flex",
                tablet: "flex",
                mobile: "flex"
              },
              styles: { 
                // ✅ VIEWPORT DEFAULTS: Row/Wrap for Desktop, Column for Mobile
                desktop: { 
                  backgroundColor: "#ffffff", 
                  flexDirection: "row", 
                  flexWrap: "wrap",
                  flowOverflowBehavior: "scroll" 
                }, 
                tablet: { 
                  flexDirection: "row", 
                  flexWrap: "wrap",
                  flowOverflowBehavior: "scroll" 
                }, 
                mobile: { 
                  flexDirection: "column", 
                  flexWrap: "nowrap",
                  flowOverflowBehavior: "visible" 
                } 
              },
              elements: []
            }]
          }));
        },

        updateSectionDisplay: (id, mode) => {
          const { currentViewport } = get();
          set((state) => ({
            sections: state.sections.map(s => s.id === id ? {
              ...s,
              displayMode: { ...s.displayMode, [currentViewport]: mode },
              styles: { ...s.styles, [currentViewport]: { ...s.styles[currentViewport], display: mode } }
            } : s)
          }));
        },

        addElementToSection: (sectionId, type, x, y) => {
          const { currentViewport, sections, canvasWidth } = get();
          const section = sections.find(s => s.id === sectionId);
          if (!section) return;

          const isFlow = section.displayMode[currentViewport] !== "free";
          const sectionHeight = section.height_px[currentViewport];
          const behavior = section.styles?.[currentViewport]?.flowOverflowBehavior || "scroll";

          // ✅ Phase 3 Buffer Gatekeeper preserved
          if (isFlow && behavior === "scroll") {
            const orderedZone = document.getElementById(sectionId)?.querySelector('.ordered-zone') as HTMLElement;
            if (orderedZone) {
              const limit = sectionHeight * 0.9;
              if (orderedZone.offsetHeight >= limit - 25) {
                 return;
              }
            }
          }

          const id = uuidv4();
          
          // ✅ STATE DEEP-NESTING: Full property copies for every viewport
          const newElement: CanvasElement = {
            id, type: type as any, parentId: sectionId, zIndex: 10,
            content: "New " + type,
            responsive: {
              desktop: { 
                width_pct: 25, 
                height_pct: 20, 
                x_pct: calculatePercentage(x, canvasWidth.desktop), 
                y_pct: calculatePercentage(y, sectionHeight),
                mode: isFlow ? "ordered" : "free",
                anchorRef: isFlow ? "flow_end" : "section_origin"
              },
              tablet: { 
                width_pct: 40, 
                height_pct: 20, 
                x_pct: 10, 
                y_pct: 10, 
                mode: "ordered", 
                anchorRef: "flow_end" 
              },
              mobile: { 
                width_pct: 90, 
                height_pct: 15, 
                x_pct: 5, 
                y_pct: 5, 
                mode: "ordered", 
                anchorRef: "flow_end" 
              },
            },
            styles: { 
              desktop: { backgroundColor: type.includes("button") ? "#3b82f6" : "#f3f4f6", padding: "10px", borderRadius: "4px" },
              tablet: { padding: "8px" }, 
              mobile: { padding: "12px" } 
            }
          };

          set((state) => ({
            elements: { ...state.elements, [id]: newElement },
            sections: state.sections.map(s => s.id === sectionId ? { ...s, elements: [...s.elements, id] } : s)
          }));
        },

        updateElementPosition: (id, x_pct, y_pct) => {
          const { currentViewport, elements } = get();
          const el = elements[id];
          if (!el) return;

          const vpData = el.responsive[currentViewport];
          const clampedX = Math.max(0, Math.min(x_pct, 100 - vpData.width_pct));
          const clampedY = vpData.mode === "free" ? Math.max(0, Math.min(y_pct, 100 - vpData.height_pct)) : y_pct;

          set((state) => ({
            elements: {
              ...state.elements,
              [id]: {
                ...state.elements[id],
                responsive: {
                  ...state.elements[id].responsive,
                  [currentViewport]: { ...state.elements[id].responsive[currentViewport], x_pct: clampedX, y_pct: clampedY }
                }
              }
            }
          }));
        },

        updateSectionHeight: (id, h) => set((state) => ({
          sections: state.sections.map(s => s.id === id ? { ...s, height_px: { ...s.height_px, [state.currentViewport]: h } } : s)
        })),

        updateStyles: (id, newStyles) => {
          const { currentViewport, elements } = get();
          if (elements[id]) {
            set((state) => ({
              elements: {
                ...state.elements,
                [id]: {
                  ...state.elements[id],
                  styles: {
                    ...state.elements[id].styles,
                    [currentViewport]: { ...state.elements[id].styles[currentViewport], ...newStyles }
                  }
                }
              }
            }));
          } else {
            set((state) => ({
              sections: state.sections.map(s => s.id === id ? {
                ...s,
                styles: {
                  ...s.styles,
                  [currentViewport]: { ...(s.styles?.[currentViewport] || {}), ...newStyles }
                }
              } : s)
            }));
          }
        },

        toggleLayoutMode: (id) => {
          const { currentViewport, elements } = get();
          const el = elements[id];
          if (!el) return;

          const currentMode = el.responsive?.[currentViewport]?.mode || "ordered";
          const nextMode = currentMode === "ordered" ? "free" : "ordered";
          
          let newX = el.responsive[currentViewport].x_pct;
          let newY = el.responsive[currentViewport].y_pct;

          if (nextMode === "free") {
            const elDom = document.getElementById(id);
            const sectionDom = document.getElementById(el.parentId!);
            const orderedZone = sectionDom?.querySelector('.ordered-zone') as HTMLElement;

            if (elDom && sectionDom && orderedZone) {
              const elRect = elDom.getBoundingClientRect();
              const sectionRect = sectionDom.getBoundingClientRect();
              const orderedRect = orderedZone.getBoundingClientRect();
              const pixelX = elRect.left - sectionRect.left;
              const pixelY = elRect.top - orderedRect.bottom;

              const freeZoneHeight = sectionDom.offsetHeight - orderedZone.offsetHeight;
              const freeZoneWidth = sectionRect.width;

              newX = (pixelX / freeZoneWidth) * 100;
              newY = freeZoneHeight > 10 ? (pixelY / freeZoneHeight) * 100 : 0;
              newX = Math.max(0, Math.min(newX, 85));
              newY = Math.max(0, Math.min(newY, 85));
            }
          }

          set((state) => ({
            elements: {
              ...state.elements,
              [id]: {
                ...state.elements[id],
                responsive: {
                  ...state.elements[id].responsive,
                  [currentViewport]: { 
                    ...state.elements[id].responsive[currentViewport], 
                    mode: nextMode,
                    x_pct: newX,
                    y_pct: newY,
                    anchorRef: nextMode === "free" ? "flow_end" : "section_origin" 
                  }
                }
              }
            }
          }));
        },

        reorderElement: (id, direction) => {
          const { elements } = get();
          const el = elements[id];
          if (!el?.parentId) return;
          set((state) => ({
            sections: state.sections.map(s => {
              if (s.id !== el.parentId) return s;
              const newIds = [...s.elements];
              const idx = newIds.indexOf(id);
              const target = direction === "up" ? idx - 1 : idx + 1;
              if (target < 0 || target >= newIds.length) return s;
              [newIds[idx], newIds[target]] = [newIds[target], newIds[idx]];
              return { ...s, elements: newIds };
            })
          }));
        },

        reorderSection: (id, direction) => {
          set((state) => {
            const newSections = [...state.sections];
            const idx = newSections.findIndex(s => s.id === id);
            const targetIdx = direction === "up" ? idx - 1 : idx + 1;
            if (targetIdx < 0 || targetIdx >= newSections.length) return state;
            [newSections[idx], newSections[targetIdx]] = [newSections[targetIdx], newSections[idx]];
            return { sections: newSections };
          });
        },

        updateContent: (id, content) => set((state) => ({
          elements: { ...state.elements, [id]: { ...state.elements[id], content } }
        })),

        removeElement: (id) => set((state) => {
          const parentId = state.elements[id]?.parentId;
          const newElements = { ...state.elements };
          delete newElements[id];
          return { 
            elements: newElements, 
            selectedElementId: null,
            sections: state.sections.map(s => s.id === parentId ? { ...s, elements: s.elements.filter(eid => eid !== id) } : s)
          };
        }),

        removeSection: (id) => set((state) => ({
          sections: state.sections.filter(s => s.id !== id),
          selectedElementId: state.selectedElementId === id ? null : state.selectedElementId
        })),

        exportProject: () => {
          const data = JSON.stringify({ sections: get().sections, elements: get().elements }, null, 2);
          const blob = new Blob([data], { type: "application/json" });
          const link = document.createElement("a");
          link.href = URL.createObjectURL(blob);
          link.download = "liquid-design.json";
          link.click();
        }
      }),
      { name: "the-lab-v2-liquid-storage" }
    )
  )
);