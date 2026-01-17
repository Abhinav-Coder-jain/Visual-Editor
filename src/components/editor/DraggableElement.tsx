"use client";
import React, { useState, useEffect, useRef } from "react";
import { useEditorStore } from "../../app/store/useEditorStore";
// ✅ Cleaned up unused icons for the PoC
import { Trash2, Move, Unlock, Image as ImageIcon } from "lucide-react";
import { calculatePercentage } from "../../app/utils/coords";

export default function DraggableElement({ elementId }: { elementId: string }) {
  const { 
    elements, selectElement, selectedElementId, 
    currentViewport, removeElement, isPreviewMode, 
    updateSectionHeight, sections // Needed for percentage math
  } = useEditorStore();

  // ✅ Get fresh data for this specific element
  const element = elements[elementId];
  const containerRef = useRef<HTMLDivElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });

  if (!element) return null;

  const isSelected = selectedElementId === element.id;
  const vpData = element.responsive[currentViewport];
  const elementStyles = element.styles[currentViewport] || {};

  // ✅ Logic for Phase 1: Everything is relative to Section
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const sectionElement = document.getElementById(element.parentId!);
      if (!sectionElement) return;

      const rect = sectionElement.getBoundingClientRect();

      if (isDragging && vpData.mode === "free") {
        const newX = e.clientX - startPos.x;
        const newY = e.clientY - startPos.y;
        
        // Convert to percentage and update store
        const x_pct = calculatePercentage(newX, rect.width);
        const y_pct = calculatePercentage(newY, rect.height);
        
        // Update store logic would go here in useEditorStore
        // (For the PoC, we update the local store via a new action)
      }

      if (isResizing) {
        const newW = e.clientX - rect.left - (vpData.x_pct * rect.width / 100);
        const newH = e.clientY - rect.top - (vpData.y_pct * rect.height / 100);
        
        // Convert to percentage
        const w_pct = calculatePercentage(newW, rect.width);
        const h_pct = calculatePercentage(newH, rect.height);
        // Update store...
      }
    };

    const handleMouseUp = () => { 
      setIsDragging(false); 
      setIsResizing(false); 
    };

    if (isDragging || isResizing) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => { 
      window.removeEventListener("mousemove", handleMouseMove); 
      window.removeEventListener("mouseup", handleMouseUp); 
    };
  }, [isDragging, isResizing, startPos, element, currentViewport]);

  return (
    <div
     ref={containerRef}
      // ✅ onClick handles persistent selection for PropertyPanel
      onClick={(e) => {
        e.stopPropagation();
        selectElement(element.id);
      }}
      // ✅ onMouseDown handles interaction ONLY
      onMouseDown={(e) => {
        if (isPreviewMode || (e.target as HTMLElement).closest('.action-button')) return;
        if (vpData.mode === "free") {
          setIsDragging(true);
          const rect = containerRef.current!.getBoundingClientRect();
          const parentRect = document.getElementById(element.parentId!)!.getBoundingClientRect();
          setStartPos({ 
            x: e.clientX - (rect.left - parentRect.left), 
            y: e.clientY - (rect.top - parentRect.top) 
          });
        }
      }}
      style={{
        position: vpData.mode === "ordered" ? "relative" : "absolute",
        left: vpData.mode === "ordered" ? "auto" : `${vpData.x_pct}%`,
        top: vpData.mode === "ordered" ? "auto" : `${vpData.y_pct}%`,
        width: `${vpData.width_pct}%`,
        height: `${vpData.height_pct}%`,
        zIndex: isSelected ? 100 : (element.zIndex || 10),
        cursor: isPreviewMode ? "default" : isDragging ? "grabbing" : "grab",
      }}
      className={`group transition-shadow ${!isPreviewMode && isSelected ? "ring-2 ring-blue-500 shadow-xl" : ""}`}  >
      {/* Action Toolbar */}
      {!isPreviewMode && isSelected && (
        <div className="absolute -top-10 left-0 flex items-center bg-[#1a1a1a] rounded shadow-xl action-button">
          <div className="bg-blue-600 p-2 text-white"><Move size={12} /></div>
          <button onClick={() => removeElement(element.id)} className="p-2 text-red-500"><Trash2 size={14} /></button>
        </div>
      )}

      {/* Content Area */}
      <div className="w-full h-full flex items-center justify-center bg-gray-50 border border-gray-200">
         <span className="text-[10px] text-gray-400 capitalize">{element.type}</span>
      </div>

      {/* Resize Handle (Restricted to Right/Down in Phase 3) */}
      {!isPreviewMode && isSelected && (
        <div 
          onMouseDown={(e) => { e.stopPropagation(); setIsResizing(true); }} 
          className="absolute bottom-0 right-0 w-3 h-3 cursor-nwse-resize bg-blue-600 z-[9999]" 
        />
      )}
    </div>
  );
}