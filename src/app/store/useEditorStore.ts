import { create } from "zustand";
import { persist } from "zustand/middleware";
import { temporal } from "zundo"; // ✅ Added history middleware
import { v4 as uuidv4 } from 'uuid';
import { EditorState, CanvasElement, ViewportType } from "../types/editor";

interface EditorActions {
  setViewport: (viewport: ViewportType) => void;
  selectElement: (id: string | null) => void;
  addElement: (type: string, x: number, y: number, parentId?: string | null) => void;
  updateElementPosition: (id: string, x: number, y: number) => void;
  updateDimensions: (id: string, width: string, height: string) => void;
  updateStyles: (id: string, newStyles: Record<string, any>) => void;
  updateContent: (id: string, content: string) => void;
  removeElement: (id: string) => void;
  isPreviewMode: boolean;
  togglePreviewMode: () => void;
  breakElementFree: (id: string) => void;
  unlockViewport: (viewport: ViewportType) => void;
  resetViewport: (viewport: ViewportType) => void;
  exportProject: () => void;
  // ✅ History Control Methods
  undo: () => void;
  redo: () => void;
 
  updateCanvasHeight: (viewport: ViewportType, newHeight: number) => void;
  reorderElement: (id: string, direction: "up" | "down") => void;
}

export const useEditorStore = create<EditorState & EditorActions>()(
  temporal( // ✅ Final Temporal Wrapper
    persist(
      (set, get) => ({
        elements: [],
        selectedElementId: null,
        currentViewport: "desktop",
        isPreviewMode: false,
        viewportSettings: { tablet: { isEdited: false }, mobile: { isEdited: false } },
        canvasHeight: { desktop: 1200, tablet: 1200, mobile: 1200 }, // Default starting heights
       reorderElement: (id, direction) => {
  const { elements } = get();
  const el = elements.find(e => e.id === id);
  if (!el?.parentId) return;

  const parent = elements.find(p => p.id === el.parentId);
  if (!parent || !parent.childrenIds) return;

  const newChildrenIds = [...parent.childrenIds];
  const currentIndex = newChildrenIds.indexOf(id);
  const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;

  // Prevent moving out of bounds
  if (targetIndex < 0 || targetIndex >= newChildrenIds.length) return;

  // Swap the IDs in the array
  [newChildrenIds[currentIndex], newChildrenIds[targetIndex]] = 
  [newChildrenIds[targetIndex], newChildrenIds[currentIndex]];

  set((state) => ({
    elements: state.elements.map(e => 
      e.id === parent.id ? { ...e, childrenIds: newChildrenIds } : e
    )
  }));
},
     // Inside useEditorStore.ts
updateCanvasHeight: (vp, h) => set((state) => {
  const { viewportSettings } = state;
  const newHeight = Math.max(state.canvasHeight[vp], h + 400);
  
  const updatedHeights = { ...state.canvasHeight, [vp]: newHeight };

  // ✅ CASCADING HEIGHT: If on Desktop, update Locked Viewports
  if (vp === "desktop") {
    if (!viewportSettings.tablet.isEdited) updatedHeights.tablet = newHeight;
    if (!viewportSettings.mobile.isEdited) updatedHeights.mobile = newHeight;
  }

  return { canvasHeight: updatedHeights };
}),
        // ✅ History Accessors
        undo: () => (get() as any).temporal.getState().undo(),
        redo: () => (get() as any).temporal.getState().redo(),

        setViewport: (v) => set({ currentViewport: v }),
        selectElement: (id) => set({ selectedElementId: id }),
        togglePreviewMode: () => set((s) => ({ isPreviewMode: !s.isPreviewMode, selectedElementId: null })),

        unlockViewport: (vp) => {
          if (vp === "desktop") return;
          set((state) => ({ viewportSettings: { ...state.viewportSettings, [vp]: { isEdited: true } } }));
        },

       // Replace the resetViewport in useEditorStore.ts
resetViewport: (vp) => {
  if (vp === "desktop") return;

  const { elements } = get();
  
  
  const resetElements = elements.map((el) => ({
    ...el,
    isHidden: { 
      ...el.isHidden, 
      [vp]: !!el.isHidden?.desktop 
    } as any, 
    styles: { 
      ...el.styles, 
      [vp]: { ...el.styles.desktop } 
    } as any,
    width: { 
      ...el.width, 
      [vp]: el.width.desktop 
    } as any,
    height: { 
      ...el.height, 
      [vp]: el.height.desktop 
    } as any,
  }));

  set((state) => ({
    // ✅ Use spread to preserve all existing settings while updating specific viewport
    viewportSettings: {
      ...state.viewportSettings,
      [vp]: { isEdited: false },
    },
    elements: resetElements,
  }));
},
        addElement: (type, x, y, parentId = null) => {
          const { currentViewport, viewportSettings } = get();
          if (currentViewport !== "desktop" && !viewportSettings[currentViewport].isEdited) return;

          const id = uuidv4();
          const isSect = type.includes("section") || type === "navbar" || type === "footer";
          const isBtn = type.includes("button");
          const isPricing = type === "pricing";

          const defaultWidth = isSect ? "100%" : isBtn ? "180px" : isPricing ? "300px" : "250px";
          const defaultHeight = type === "navbar" ? "80px" : type === "button-primary" ? "50px" : isPricing ? "450px" : isSect ? "400px" : "100px";

          const desktopStyles = { 
            backgroundColor: type === "button-primary" ? "#2563eb" : type === "button-secondary" ? "transparent" : isSect ? "#d1d5db" : "lightGray",
            color: type === "button-primary" ? "#ffffff" : "#374151",
            border: type === "button-secondary" ? "2px solid #374151" : "none",
            borderRadius: (isBtn || isPricing) ? "8px" : "0px",
            display: (isSect || isPricing || isBtn) ? 'flex' : 'block',
            flexDirection: isPricing ? 'column' : 'row' as any,
            justifyContent: (isBtn || isPricing) ? 'center' : 'flex-start',
            alignItems: (isBtn || isPricing) ? 'center' : 'stretch',
            padding: isBtn ? "10px 20px" : isPricing ? "30px" : isSect ? "20px" : "0px",
            gap: "15px",
            fontSize: type === "heading" ? "24px" : "16px",
            boxShadow: isPricing ? "0 10px 15px -3px rgb(0 0 0 / 0.1)" : "none"
          };

          const newElement: CanvasElement = {
            id, type, parentId, childrenIds: [], zIndex: isSect ? 1 : 10,
            content: type === "button-primary" ? "Primary Action" : type === "button-secondary" ? "Secondary Action" : type === "pricing" ? "Standard Plan" : type === "heading" ? "New Heading" : type === "paragraph" ? "New Paragraph text..." : "",
            x: { desktop: x, tablet: 20, mobile: 10 },
            y: { desktop: y, tablet: y, mobile: y },
            width: { desktop: defaultWidth, tablet: defaultWidth, mobile: defaultWidth },
            height: { desktop: defaultHeight, tablet: defaultHeight, mobile: defaultHeight },
            styles: { desktop: desktopStyles, tablet: { ...desktopStyles, flexDirection: 'row' as any, flexWrap: 'wrap' as any, gap: '20px' }, mobile: { ...desktopStyles, flexDirection: 'column' as any, gap: '15px' } },
            isHidden: {
              desktop: currentViewport !== "desktop",
              tablet: currentViewport === "tablet" ? false : (currentViewport === "desktop" ? viewportSettings.tablet.isEdited : true),
              mobile: currentViewport === "mobile" ? false : (currentViewport === "desktop" ? viewportSettings.mobile.isEdited : true),
            }
          };

          set((state) => {
            let updatedElements = [...state.elements, newElement];
            const spawn = (cType: string, cStyle: any, cText: string) => {
              const cId = uuidv4();
              const childStyles = { textAlign: 'center', marginBottom: '10px', ...cStyle };
              updatedElements.push({
                id: cId, type: cType, parentId: id, content: cText, childrenIds: [],
                zIndex: 10, x: { desktop: 0, tablet: 0, mobile: 0 }, y: { desktop: 0, tablet: 0, mobile: 0 },
                width: { desktop: "100%", tablet: "100%", mobile: "100%" },
                height: { desktop: "auto", tablet: "auto", mobile: "auto" },
                styles: { desktop: childStyles, tablet: { ...childStyles, flexWrap: 'wrap' as any }, mobile: childStyles },
                isHidden: {
                  desktop: currentViewport !== "desktop",
                  tablet: currentViewport === "tablet" ? false : (currentViewport === "desktop" ? viewportSettings.tablet.isEdited : true),
                  mobile: currentViewport === "mobile" ? false : (currentViewport === "desktop" ? viewportSettings.mobile.isEdited : true),
                }
              });
              newElement.childrenIds.push(cId);
            };
            if (type === "navbar") spawn("image", { width: "120px", height: "40px" }, "");
            else if (type === "pricing") {
              spawn("heading", { fontSize: "28px" }, "$49/mo");
              spawn("paragraph", { fontSize: "14px", color: "#666" }, "Standard Plan Features.");
              spawn("button-primary", { width: "100%", marginTop: "auto" }, "Buy Now");
            } else if (type === "card") {
              newElement.styles.desktop.flexDirection = "column";
              newElement.styles.tablet.flexDirection = "column";
              newElement.styles.mobile.flexDirection = "column";
              spawn("heading", { fontSize: "20px" }, "Card Title");
              spawn("paragraph", { fontSize: "14px" }, "Description text goes here.");
            }
            if (parentId) {
              updatedElements = updatedElements.map(el => el.id === parentId ? { ...el, childrenIds: [...el.childrenIds, id] } : el);
            }
            return { elements: updatedElements };
          });
        },

        removeElement: (id) => {
          const { currentViewport, viewportSettings } = get();
          if (currentViewport !== "desktop" && !viewportSettings[currentViewport].isEdited) return;
          set((state) => ({
            elements: state.elements.map((el) => {
              if (el.id === id || el.parentId === id) {
                if (currentViewport !== "desktop") return { ...el, isHidden: { ...el.isHidden, [currentViewport]: true } };
                return null;
              }
              return el;
            }).filter(Boolean) as CanvasElement[],
            selectedElementId: null
          }));
        },

        updateElementPosition: (id, x, y) => {
          const { currentViewport, viewportSettings } = get();
          if (currentViewport !== "desktop" && !viewportSettings[currentViewport].isEdited) return;
          set((state) => ({ elements: state.elements.map((el) => el.id === id ? { ...el, x: { ...el.x, [currentViewport]: x }, y: { ...el.y, [currentViewport]: y } } : el) }));
        },

        updateDimensions: (id, w, h) => {
          const { currentViewport, viewportSettings } = get();
          if (currentViewport !== "desktop" && !viewportSettings[currentViewport].isEdited) return;
          set((state) => ({
            elements: state.elements.map((el) => {
              if (el.id !== id) return el;
              const updatedWidth = { ...el.width, [currentViewport]: w };
              const updatedHeight = { ...el.height, [currentViewport]: h };
              if (currentViewport === "desktop") {
                if (!viewportSettings.tablet.isEdited) { updatedWidth.tablet = w; updatedHeight.tablet = h; }
                if (!viewportSettings.mobile.isEdited) { updatedWidth.mobile = w; updatedHeight.mobile = h; }
              }
              return { ...el, width: updatedWidth, height: updatedHeight };
            }),
          }));
        },

        updateStyles: (id, newStyles) => {
          const { currentViewport, viewportSettings } = get();
          if (currentViewport !== "desktop" && !viewportSettings[currentViewport].isEdited) return;
          set((state) => ({
            elements: state.elements.map((el) => {
              if (el.id !== id) return el;
              const updatedStyles = { ...el.styles };
              updatedStyles[currentViewport] = { ...updatedStyles[currentViewport], ...newStyles };
              if (currentViewport === "desktop") {
                if (!viewportSettings.tablet.isEdited) updatedStyles.tablet = { ...updatedStyles.tablet, ...newStyles };
                if (!viewportSettings.mobile.isEdited) updatedStyles.mobile = { ...updatedStyles.mobile, ...newStyles };
              }
              return { ...el, styles: updatedStyles };
            }),
          }));
        },

        updateContent: (id, content) => {
          const { currentViewport, viewportSettings } = get();
          if (currentViewport !== "desktop" && !viewportSettings[currentViewport].isEdited) return;
          set((state) => ({ elements: state.elements.map(el => el.id === id ? { ...el, content } : el) }));
        },

        breakElementFree: (id) => {
          const { currentViewport, viewportSettings } = get();
          if (currentViewport !== "desktop" && !viewportSettings[currentViewport].isEdited) return;
          set((state) => {
            const target = state.elements.find(el => el.id === id);
            if (!target || !target.parentId) return state;
            return { elements: state.elements.map(el => {
              if (el.id === id) return { ...el, parentId: null };
              if (el.id === target.parentId) return { ...el, childrenIds: el.childrenIds.filter(cid => cid !== id) };
              return el;
            })};
          });
        },

        exportProject: () => {
          const data = JSON.stringify(get().elements, null, 2);
          const blob = new Blob([data], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url; link.download = "the-lab-v2.json"; link.click();
        },
      }),
      { name: "the-lab-v2-storage" }
    ),
    {
      // ✅ Partialize to only track design data for history
      partialize: (state) => ({ 
        elements: state.elements, 
        viewportSettings: state.viewportSettings 
      }),
      limit: 50,
    }
  )
);