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
  // ✅ Phase 1: Elements must drop into sections
  addSection: () => void;
  addElementToSection: (sectionId: string, type: string, x: number, y: number) => void;
  updateSectionHeight: (id: string, height: number) => void;
  removeElement: (id: string) => void;
  isPreviewMode: boolean;
  togglePreviewMode: () => void;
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

        setViewport: (v) => set({ currentViewport: v }),
        selectElement: (id) => set({ selectedElementId: id }),
        togglePreviewMode: () => set((s) => ({ isPreviewMode: !s.isPreviewMode, selectedElementId: null })),

        // ✅ Phase 1: Canvas is a Flex Column, so sections just stack
        addSection: () => {
          const id = uuidv4();
          const newSection = {
            id,
            height_px: { desktop: 500, tablet: 320, mobile: 156 }, // Scaling Formula applied
            displayMode: { desktop: "flex", tablet: "flex", mobile: "flex" },
            elements: []
          };
          set((state) => ({ sections: [...state.sections, newSection] }));
        },

        // ✅ Phase 1: Convert dropped pixels to percentages immediately
        addElementToSection: (sectionId, type, x, y) => {
          const { currentViewport, sections, canvasWidth } = get();
          const section = sections.find(s => s.id === sectionId);
          if (!section) return;

          const id = uuidv4();
          const width_pct = calculatePercentage(200, canvasWidth[currentViewport]);
          const height_pct = calculatePercentage(100, section.height_px[currentViewport]);
          const x_pct = calculatePercentage(x, canvasWidth[currentViewport]);
          const y_pct = calculatePercentage(y, section.height_px[currentViewport]);

          const newElement: CanvasElement = {
            id,
            type: type as any,
            parentId: sectionId,
            zIndex: 10,
            responsive: {
              desktop: { width_pct, height_pct, x_pct, y_pct, mode: "ordered", anchorRef: "section_origin" },
              tablet: { width_pct, height_pct, x_pct, y_pct, mode: "ordered", anchorRef: "section_origin" },
              mobile: { width_pct, height_pct, x_pct, y_pct, mode: "ordered", anchorRef: "section_origin" },
            },
            styles: { desktop: {}, tablet: {}, mobile: {} }
          };

          set((state) => ({
            elements: { ...state.elements, [id]: newElement },
            sections: state.sections.map(s => s.id === sectionId ? { ...s, elements: [...s.elements, id] } : s)
          }));
        },

        updateSectionHeight: (id, h) => set((state) => ({
          sections: state.sections.map(s => s.id === id ? { ...s, height_px: { ...s.height_px, [state.currentViewport]: h } } : s)
        })),

        removeElement: (id) => set((state) => {
          const newElements = { ...state.elements };
          delete newElements[id];
          return { elements: newElements, selectedElementId: null };
        }),
      }),
      { name: "the-lab-v2-liquid-storage" }
    )
  )
);