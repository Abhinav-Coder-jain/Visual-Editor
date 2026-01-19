"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { temporal } from "zundo";
import { v4 as uuidv4 } from 'uuid';
import { EditorState, CanvasElement, ViewportType } from "../types/editor";
import { calculatePercentage, pxToPct , calculateSuggestedHeight } from "../utils/coords";

interface EditorActions {
  setViewport: (viewport: ViewportType) => void;
  setInteracting: (val: boolean) => void;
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
        isInteracting: false,

        undo: () => (get() as any).temporal.getState().undo(),
        redo: () => (get() as any).temporal.getState().redo(),
        
        // ✅ 4.5 VIEWPORT INTERACTION TRIGGER
        setInteracting: (val) => set({ isInteracting: val }),

        // ✅ 4.5 & 4.6 VIEWPORT TRANSITION GUARD & AUTO-RECENTER
      // Inside useEditorStore.ts

setViewport: (v) => {
  const { elements, sections, currentViewport, canvasWidth, isInteracting } = get();
  
  if (isInteracting) return; 

  const sourceWidth = canvasWidth[currentViewport];
  const targetWidth = canvasWidth[v];
  const updatedSections = [...sections];

  // ✅ LINEAR SCALING LOGIC
  updatedSections.forEach(section => {
    // If the section height for the target viewport is still at default, calculate a suggestion
    const currentH = section.height_px[currentViewport];
    const targetH = section.height_px[v];
    
    // Simple heuristic: If target is default (600/450/800) and we are switching viewports
    if (targetH === 600 || targetH === 450 || targetH === 800) {
      // Calculate how much space elements currently occupy (dummy 70% for now or calculate actual bounds)
      const suggested = calculateSuggestedHeight(currentH, sourceWidth, targetWidth, 70);
      section.height_px[v] = suggested;
    }
  });

  const updatedElements = { ...elements };
  Object.keys(updatedElements).forEach(id => {
    const el = updatedElements[id];
    const vpData = el.responsive[v];
    
    // ✅ AUTO-RECENTER: Keep "Free" elements within new device bounds
    if (vpData.mode === "free") {
      if (vpData.x_pct + vpData.width_pct > 100) {
        vpData.x_pct = Math.max(0, 100 - vpData.width_pct);
      }
      if (vpData.anchorRef === "section_origin" && vpData.y_pct + vpData.height_pct > 100) {
        vpData.y_pct = Math.max(0, 100 - vpData.height_pct);
      }
    }
  });

  set({ 
    currentViewport: v, 
    elements: updatedElements,
    sections: updatedSections 
  });
},

        selectElement: (id) => set({ selectedElementId: id }),
        togglePreviewMode: () => set((s) => ({ isPreviewMode: !s.isPreviewMode, selectedElementId: null })),

  updateElementDimensions: (id, width_pct, height_pct) => {
  if (isNaN(width_pct) || isNaN(height_pct)) return;
  const { currentViewport, canvasWidth } = get();

  set((state) => {
    const element = state.elements[id];
    if (!element) return state;

    const newResponsive = { ...element.responsive };

    // 1. Update the active viewport branch
    newResponsive[currentViewport] = {
      ...newResponsive[currentViewport],
      width_pct: parseFloat(width_pct.toFixed(2)),
      height_pct: parseFloat(height_pct.toFixed(2))
    };

    // 2. ✅ AUTOMATED MULTI-VIEWPORT CALCULATION
    if (currentViewport === "desktop") {
      (["tablet", "mobile"] as const).forEach(vp => {
        // Calculate the width ratio (e.g., Desktop 1200 / Tablet 768)
        const ratio = canvasWidth.desktop / canvasWidth[vp];
        
        // We suggest a width that grows on smaller screens to keep design integrity
        const suggestedWidth = Math.min(95, width_pct * (ratio * 0.75)); 
        
        newResponsive[vp] = {
          ...newResponsive[vp],
          width_pct: parseFloat(suggestedWidth.toFixed(2)),
          // Height stays same percentage because vertical scaling is linear
          height_pct: parseFloat(height_pct.toFixed(2))
        };
      });
    }

    return {
      elements: {
        ...state.elements,
        [id]: { ...element, responsive: newResponsive }
      }
    };
  });
},

        addSection: (mode) => {
          const id = uuidv4();
          set((state) => ({
            sections: [...state.sections, {
              id,
              height_px: { desktop: 600, tablet: 450, mobile: 800 },
              displayMode: { desktop: "flex", tablet: "flex", mobile: "flex" }, 
              styles: { 
                desktop: { backgroundColor: "#ffffff", flexDirection: "row", flexWrap: "wrap", flowOverflowBehavior: "scroll" }, 
                tablet: { flexDirection: "row", flexWrap: "wrap", flowOverflowBehavior: "scroll" }, 
                mobile: { flexDirection: "column", flexWrap: "nowrap", flowOverflowBehavior: "visible" } 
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

  // ✅ PRESERVED: Phase 3 Buffer Gatekeeper (90% Ceiling)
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
  const isMedia = type === 'image' || type === 'video';
  
  // ✅ FIX: Core Visuals shared across all branches at birth to prevent "White Box"
  const baseStyles = {
    backgroundColor: isMedia 
    ? "transparent" 
    : (type.includes("button") ? "#3b82f6" : "#f3f4f6"),
    borderRadius: "0.67%",
    fontSize: "2.67%",
    color: "#000000",
   backgroundType: isMedia ? "image" : "color"// Explicitly set to prevent background leakage
  };

  const newElement: CanvasElement = {
    id, type: type as any, parentId: sectionId, zIndex: 10,
    content: type.includes("button") ? "Click Here" : "New " + type,
    responsive: {
      desktop: { 
        width_pct: 25, height_pct: 20, 
        x_pct: calculatePercentage(x, canvasWidth.desktop), 
        y_pct: calculatePercentage(y, sectionHeight),
        mode: isFlow ? "ordered" : "free",
        anchorRef: isFlow ? "flow_end" : "section_origin"
      },
      // ✅ FIX: Layout mode initialized consistently across devices
      tablet: { 
        width_pct: 45, height_pct: 18, 
        x_pct: 10, y_pct: 10, // Default baseline for secondary viewports
        mode: isFlow ? "ordered" : "free", 
        anchorRef: isFlow ? "flow_end" : "section_origin" 
      },
      mobile: { 
        width_pct: 90, height_pct: 12, 
        x_pct: 5, y_pct: 5, 
        mode: isFlow ? "ordered" : "free", 
        anchorRef: isFlow ? "flow_end" : "section_origin" 
      },
    },
    styles: { 
      // ✅ FIX: Visual core applied to all JSON branches immediately
      desktop: { ...baseStyles },
      tablet: { ...baseStyles, padding: "1.78%", fontSize: "3.11%" }, 
      mobile: { ...baseStyles, padding: "1.5%", fontSize: "2.0%" } 
    }
  };

  set((state) => ({
    elements: { ...state.elements, [id]: newElement },
    sections: state.sections.map(s => s.id === sectionId ? { ...s, elements: [...s.elements, id] } : s)
  }));
},

 updateElementPosition: (id, x_pct, y_pct) => {
  if (isNaN(x_pct) || isNaN(y_pct)) return;
  const { currentViewport } = get();

  set((state) => {
    const element = state.elements[id];
    if (!element) return state;

    // ✅ ISOLATION: We update ONLY the currentViewport key. 
    // This allows the element to have a different X/Y on every device.
    const currentData = element.responsive[currentViewport];
    const updatedViewportData = {
      ...currentData,
      x_pct: parseFloat(x_pct.toFixed(2)),
      y_pct: currentData.mode === "free" ? parseFloat(y_pct.toFixed(2)) : currentData.y_pct
    };

    return {
      elements: {
        ...state.elements,
        [id]: {
          ...element,
          responsive: {
            ...element.responsive,
            [currentViewport]: updatedViewportData
          }
        }
      }
    };
  });
},
  updateSectionHeight: (id, h) => set((state) => ({
          sections: state.sections.map(s => s.id === id ? { ...s, height_px: { ...s.height_px, [state.currentViewport]: h } } : s)
        })),
        
    updateStyles: (id, newStyles) => {
  const { currentViewport, elements, sections } = get();
  const el = elements[id];
  const section = sections.find(s => s.id === (el ? el.parentId : id));
  if (!section) return;

  const sectionH = section.height_px[currentViewport];
  const processedStyles = { ...newStyles };
  
  Object.keys(newStyles).forEach(key => {
    const val = newStyles[key];
    
    if (typeof val === 'string') {
      // ✅ UNIT FIX: Keep em/rem as raw units for native browser scaling
      // Only convert raw 'px' strings to liquid percentages
      if (val.includes('px')) {
        processedStyles[key] = pxToPct(val, sectionH);
      } else {
        processedStyles[key] = val; // Preserves '1em', '2rem', etc.
      }
    }
  });

  // ✅ CORE SYNC: Traits that mirror across all viewports
  const coreVisuals = ['backgroundColor', 'backgroundType', 'backgroundImage', 'color', 'borderRadius', 'textAlign'];

  if (el) {
    set((state) => {
      const element = state.elements[id];
      const newElementStyles = { ...element.styles };

      // Update the active viewport branch
      newElementStyles[currentViewport] = {
        ...newElementStyles[currentViewport],
        ...processedStyles
      };

      // Sync non-spatial core visuals to other branches
      Object.keys(processedStyles).forEach(key => {
        if (coreVisuals.includes(key)) {
          (Object.keys(newElementStyles) as ViewportType[]).forEach(vp => {
            const finalVal = (key === 'backgroundColor' && element.type === 'image') ? 'transparent' : processedStyles[key];
            newElementStyles[vp] = { ...newElementStyles[vp], [key]: finalVal };
          });
        }
      });

      return {
        elements: {
          ...state.elements,
          [id]: { ...element, styles: newElementStyles }
        }
      };
    });
  } else {
    // Section style update logic
    set((state) => ({
      sections: state.sections.map(s => {
        if (s.id !== id) return s;
        const updatedStyles = { ...s.styles };
        updatedStyles[currentViewport] = { ...updatedStyles[currentViewport], ...processedStyles };

        Object.keys(processedStyles).forEach(key => {
          if (coreVisuals.includes(key)) {
            (Object.keys(updatedStyles) as ViewportType[]).forEach(vp => {
              updatedStyles[vp] = { ...updatedStyles[vp], [key]: processedStyles[key] };
            });
          }
        });
        return { ...s, styles: updatedStyles };
      })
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

  // 1. If transitioning to "Free", calculate current visual pixel position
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

  // ✅ FIX: Synchronize layout mode by creating NEW objects for each viewport
  set((state) => {
    const element = state.elements[id];
    const newResponsive = { ...element.responsive };

    (Object.keys(newResponsive) as ViewportType[]).forEach((vp) => {
      // Create a NEW object for this viewport's data
      newResponsive[vp] = {
        ...newResponsive[vp],
        mode: nextMode,
        x_pct: newX,
        y_pct: newY,
        anchorRef: nextMode === "free" ? "flow_end" : "section_origin"
      };
    });

    return {
      elements: {
        ...state.elements,
        [id]: {
          ...element,
          responsive: newResponsive
        }
      }
    };
  });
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