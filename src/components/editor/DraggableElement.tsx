"use client";
import React, { useState, useEffect, useRef } from "react";
import { useEditorStore } from "../../app/store/useEditorStore";
import { Trash2, Unlock, Lock, ChevronLeft, ChevronRight } from "lucide-react";
import { calculatePercentage } from "../../app/utils/coords";
import ResizeHandle from "./ResizeHandle"; 

export default function DraggableElement({ elementId }: { elementId: string }) {
  const { 
    elements, sections, selectElement, selectedElementId, currentViewport, 
    removeElement, isPreviewMode, toggleLayoutMode, reorderElement,
    updateElementPosition
  } = useEditorStore();

  const element = elements[elementId];
  const section = sections.find(s => s.id === element?.parentId);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });

  if (!element || !section) return null;

  const isSelected = selectedElementId === element.id;
  const vpData = element.responsive?.[currentViewport];
  if (!vpData) return null;

  // ✅ Section height is the primary anchor for liquid scaling
  const sectionHeight = section.height_px[currentViewport];
  const elementStyles = element.styles?.[currentViewport] || {};

  const getSemanticZIndex = (type: string, selected: boolean) => {
    if (selected) return 999;
    switch (type) {
      case 'button':
      case 'heading': return 30;
      case 'paragraph': return 20;
      case 'image': return 10;
      default: return 10;
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || vpData.mode !== "free") return;
      
      const zoneElement = containerRef.current?.parentElement;
      if (!zoneElement) return;

      const rect = zoneElement.getBoundingClientRect();
      let x_pct = calculatePercentage(e.clientX - startPos.x - rect.left, rect.width);
      let y_pct = calculatePercentage(e.clientY - startPos.y - rect.top, rect.height);
      
      updateElementPosition(element.id, x_pct, y_pct);
    };

    const handleMouseUp = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, startPos, element.id, vpData.mode, updateElementPosition]);

  // ✅ HYBRID HEIGHT CALCULATION
  // Ordered: Fixed pixels relative to Section to force container expansion.
  // Free: Percentage relative to the Flex-1 zone so elements scale with the zone.
  const calculatedHeight = vpData.mode === "ordered" 
    ? `${(vpData.height_pct * sectionHeight) / 100}px`
    : `${vpData.height_pct}%`;

  return (
    <div
      ref={containerRef}
      id={elementId} 
      onClick={(e) => { e.stopPropagation(); selectElement(element.id); }}
      onMouseDown={(e) => {
        // Prevent drag initiation if clicking UI buttons or resize handles
        if (isPreviewMode || (e.target as HTMLElement).closest('.action-button') || (e.target as HTMLElement).closest('.resize-handle')) return;
        if (vpData.mode === "free") {
          setIsDragging(true);
          const rect = containerRef.current!.getBoundingClientRect();
          setStartPos({ 
            x: e.clientX - rect.left, 
            y: e.clientY - rect.top 
          });
        }
      }}
      style={{
        position: vpData.mode === "ordered" ? "relative" : "absolute",
        left: vpData.mode === "ordered" ? "auto" : `${vpData.x_pct}%`,
        top: vpData.mode === "ordered" ? "auto" : `${vpData.y_pct}%`,
        width: `${vpData.width_pct}%`, 
        height: calculatedHeight,
        zIndex: getSemanticZIndex(element.type, isSelected), 
        cursor: isPreviewMode ? "default" : vpData.mode === "free" ? "grab" : "pointer",
        ...elementStyles
      }}
      className={`group transition-all ${isSelected ? "ring-2 ring-blue-500 shadow-xl" : ""}`}
    >
      {/* ELEMENT TOOLBAR: Floating UI */}
      {!isPreviewMode && isSelected && (
        <div className="absolute -top-10 left-0 flex items-center bg-[#1a1a1a] rounded border border-[#333] shadow-xl action-button z-[1001]">
          {vpData.mode === "ordered" && (
            <div className="flex border-r border-[#333]">
              <button 
                onClick={(e) => { e.stopPropagation(); reorderElement(element.id, 'up'); }} 
                className="p-2 text-blue-400 hover:bg-white/5 transition-colors"
                title="Move Left/Up in Flow"
              >
                <ChevronLeft size={14}/>
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); reorderElement(element.id, 'down'); }} 
                className="p-2 text-blue-400 hover:bg-white/5 transition-colors"
                title="Move Right/Down in Flow"
              >
                <ChevronRight size={14}/>
              </button>
            </div>
          )}
          <button 
            onClick={(e) => { e.stopPropagation(); toggleLayoutMode(element.id); }} 
            className="p-2 border-r border-[#333] hover:bg-white/5 transition-colors"
            title={vpData.mode === "free" ? "Lock to Flow" : "Unlock to Free Move"}
          >
            {vpData.mode === "free" ? <Unlock size={14} className="text-orange-400"/> : <Lock size={14} className="text-gray-400"/>}
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); removeElement(element.id); }} 
            className="p-2 text-red-500 hover:bg-red-500/10 transition-colors"
            title="Delete Element"
          >
            <Trash2 size={14} />
          </button>
        </div>
      )}

      {/* RESIZE HANDLE: Active on selection */}
      {!isPreviewMode && isSelected && (
        <ResizeHandle elementId={elementId} mode={vpData.mode} />
      )}
      
      {/* PLACEHOLDER CONTENT */}
      <div className="w-full h-full p-4 flex flex-col items-center justify-center min-w-[80px] min-h-[40px] pointer-events-none bg-gray-100/50">
         <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{element.type}</span>
         <span className="text-[8px] text-gray-400 italic mt-1">{vpData.mode}</span>
      </div>
    </div>
  );
}