import { create } from "zustand";
import { persist } from "zustand/middleware";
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
}

export const useEditorStore = create<EditorState & EditorActions>()(
  persist(
    (set, get) => ({
      elements: [],
      selectedElementId: null,
      currentViewport: "desktop",
      isPreviewMode: false,

      setViewport: (v) => set({ currentViewport: v }),
      selectElement: (id) => set({ selectedElementId: id }),
      togglePreviewMode: () => set((s) => ({ isPreviewMode: !s.isPreviewMode, selectedElementId: null })),

      updateContent: (id, content) => set((state) => ({
        elements: state.elements.map(el => el.id === id ? { ...el, content } : el)
      })),

      addElement: (type, x, y, parentId = null) => {
        const id = uuidv4();
        const isSect = type.includes("section") || type === "navbar" || type === "footer";
        const isBtn = type.includes("button");
        const isPricing = type === "pricing";

        const newElement: CanvasElement = {
          id,
          type,
          parentId,
          // ✅ RESTORED: Default content labels
          content: type === "button-primary" ? "Primary Action" : 
                   type === "button-secondary" ? "Secondary Action" : 
                   type === "pricing" ? "Standard Plan" : 
                   type === "heading" ? "New Heading" :
                   type === "paragraph" ? "New Paragraph text..." : "",
          childrenIds: [],
          zIndex: isSect ? 1 : 10,
          x: { desktop: x, tablet: 20, mobile: 10 },
          y: { desktop: y, tablet: y, mobile: y },
          width: { desktop: isSect ? "100%" : isBtn ? "180px" : isPricing ? "300px" : "250px", tablet: "100%", mobile: "100%" },
          height: { desktop: type === "navbar" ? "80px":  type === "button-primary"  ? "50px" : isPricing ? "450px" : isSect ? "400px" : "100px", tablet: "auto", mobile: "auto" },
          styles: { 
            desktop: { 
              // ✅ PROFESSIONAL DEFAULTS
              backgroundColor: type === "button-primary" ? "#2563eb" : 
                               type === "button-secondary" ? "transparent" : 
                               isSect ? "#d1d5db" : "lightGray",
              color: type === "button-primary" ? "#ffffff" : "#374151",
              border: type === "button-secondary" ? "2px solid #374151" : "none",
              borderRadius: (isBtn || isPricing) ? "8px" : "0px",
              display: (isSect || isPricing || isBtn) ? 'flex' : 'block',
              flexDirection: isPricing ? 'column' : 'row',
              justifyContent: (isBtn || isPricing) ? 'center' : 'flex-start',
              alignItems: (isBtn || isPricing) ? 'center' : 'stretch',
              padding: isBtn ? "10px 20px" : isPricing ? "30px" : isSect ? "20px" : "0px",
              gap: "15px",
              fontSize: type === "heading" ? "24px" : "16px",
              boxShadow: isPricing ? "0 10px 15px -3px rgb(0 0 0 / 0.1)" : "none"
            },
            tablet: { flexDirection: 'column', gap: '20px' },
            mobile: { flexDirection: 'column', gap: '15px' }
          },
        };

        set((state) => {
          let updatedElements = [...state.elements, newElement];
          const spawn = (cType: string, cStyle: any, cText: string) => {
            const cId = uuidv4();
            updatedElements.push({
              id: cId, type: cType, parentId: id, content: cText, childrenIds: [],
              x: { desktop: 0, tablet: 0, mobile: 0 }, y: { desktop: 0, tablet: 0, mobile: 0 },
              width: { desktop: "100%", tablet: "100%", mobile: "100%" },
              height: { desktop: "auto", tablet: "auto", mobile: "auto" },
              styles: { desktop: { textAlign: 'center', marginBottom: '10px', ...cStyle }, tablet: {}, mobile: {} }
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
            spawn("heading", { fontSize: "20px" }, "Card Title");
            spawn("paragraph", { fontSize: "14px" }, "Description text goes here.");
          }

          if (parentId) {
            updatedElements = updatedElements.map(el => el.id === parentId ? { ...el, childrenIds: [...el.childrenIds, id] } : el);
          }
          return { elements: updatedElements };
        });
      },

      updateElementPosition: (id, x, y) => {
        const { currentViewport } = get();
        set((state) => ({ elements: state.elements.map((el) => el.id === id ? { ...el, x: { ...el.x, [currentViewport]: x }, y: { ...el.y, [currentViewport]: y } } : el) }));
      },

      updateDimensions: (id, w, h) => {
        const { currentViewport } = get();
        set((state) => ({ elements: state.elements.map((el) => el.id === id ? { ...el, width: { ...el.width, [currentViewport]: w }, height: { ...el.height, [currentViewport]: h } } : el) }));
      },

      updateStyles: (id, newStyles) => {
        const { currentViewport } = get();
        set((state) => ({ elements: state.elements.map((el) => el.id === id ? { ...el, styles: { ...el.styles, [currentViewport]: { ...(el.styles[currentViewport] || {}), ...newStyles } } } : el) }));
      },

      breakElementFree: (id) => {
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

      removeElement: (id) => set((state) => ({ elements: state.elements.filter((el) => el.id !== id && el.parentId !== id), selectedElementId: null })),
    }),
    { name: "the-lab-v2-storage" }
  )
);