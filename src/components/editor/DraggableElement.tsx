"use client";
import React, { useState, useEffect, useRef } from "react";
import { useEditorStore } from "../../app/store/useEditorStore";
import { CanvasElement } from "../../app/types/editor";
import { Trash2, Move, Unlock, Image as ImageIcon, Video } from "lucide-react";

export default function DraggableElement({ element }: { element: CanvasElement }) {
  const { 
    elements, updateElementPosition, selectElement, selectedElementId, 
    currentViewport, viewportSettings, removeElement, isPreviewMode, breakElementFree, updateDimensions, updateContent 
  } = useEditorStore();

  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // ✅ FIX: Move hooks ABOVE any return statements
  const isSelected = selectedElementId === element.id;
  const children = elements.filter(el => el.parentId === element.id);
  const parent = elements.find(el => el.id === element.parentId);
  const parentStyles = parent?.styles[currentViewport] || {};
  const isFlowMode = parentStyles.display === "flex" || parentStyles.display === "grid";
  const elementStyles = element.styles[currentViewport] || {};

  const isLocked = currentViewport !== "desktop" && !viewportSettings[currentViewport]?.isEdited;
  const shouldPinInside = !!element.parentId || element.y[currentViewport] < 50;

  // ✅ NEW: Visibility check logic
  const isVisible = !element.isHidden?.[currentViewport];

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging && !isFlowMode) updateElementPosition(element.id, e.clientX - startPos.x, e.clientY - startPos.y);
      if (isResizing && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        updateDimensions(element.id, (e.clientX - rect.left) + "px", (e.clientY - rect.top) + "px");
      }
    };
    const handleMouseUp = () => { setIsDragging(false); setIsResizing(false); };
    if (isDragging || isResizing) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => { window.removeEventListener("mousemove", handleMouseMove); window.removeEventListener("mouseup", handleMouseUp); };
  }, [isDragging, isResizing, startPos, element, currentViewport, isFlowMode]);

  // ✅ FIX: Only return null at the very end to keep hook order consistent
  if (!isVisible) return null;

  return (
    <div
      ref={containerRef}
      onMouseDown={(e) => {
        if (isPreviewMode || isLocked || (e.target as HTMLElement).closest('.action-button') || (e.target as HTMLElement).isContentEditable) return;
        e.stopPropagation();
        selectElement(element.id);
        if (!isFlowMode) {
          setIsDragging(true);
          setStartPos({ x: e.clientX - element.x[currentViewport], y: e.clientY - element.y[currentViewport] });
        }
      }}
      style={{
        position: isFlowMode ? "relative" : "absolute",
        left: isFlowMode ? "auto" : element.x[currentViewport],
        top: isFlowMode ? "auto" : element.y[currentViewport],
        width: element.width[currentViewport],
        height: element.height[currentViewport],
        zIndex: isSelected ? 1000 : (element.zIndex || 10),
        cursor: isPreviewMode ? "default" : isLocked ? "not-allowed" : isFlowMode ? "pointer" : isDragging ? "grabbing" : "grab",
        maxWidth: "100%",
        boxSizing: "border-box"
      }}
      className={`group transition-all ${!isPreviewMode && isSelected && !isLocked ? "ring-2 ring-blue-500 shadow-xl" : ""}`}
    >
      {!isPreviewMode && isSelected && !isLocked && (
        <div className={`absolute flex items-center bg-[#1a1a1a] border border-[#333] rounded shadow-2xl z-[9999] action-button ${shouldPinInside ? "top-1 left-1" : "-top-11"}`}>
          <div className="bg-blue-600 p-2 text-white"><Move size={12} /></div>
          {element.parentId && <button onClick={(e) => { e.stopPropagation(); breakElementFree(element.id); }} className="p-2 text-orange-400 border-l border-[#222]"><Unlock size={14} /></button>}
          <button onClick={(e) => { e.stopPropagation(); removeElement(element.id); }} className="p-2 text-red-500 hover:bg-[#222] border-l border-[#222]"><Trash2 size={14} /></button>
        </div>
      )}

      <div 
        className="w-full h-full relative overflow-hidden"
        style={{
          display: elementStyles.display,
          flexDirection: elementStyles.flexDirection,
          justifyContent: elementStyles.justifyContent,
          alignItems: elementStyles.alignItems,
          backgroundColor: elementStyles.backgroundType === "image" ? "transparent" : (elementStyles.backgroundColor || "transparent"),
          backgroundImage: elementStyles.backgroundType === "image" ? elementStyles.backgroundImage : "none",
          backgroundSize: "cover",
          backgroundPosition: "center",
          borderRadius: elementStyles.borderRadius || "0px",
          color: elementStyles.color,
          fontSize: elementStyles.fontSize,
          padding: elementStyles.padding || "0px",
          ...elementStyles 
        }}
      >
        {["heading", "paragraph", "button-primary", "button-secondary", "pricing", "anchor"].includes(element.type) && (
          <div 
            contentEditable={!isPreviewMode && !isLocked}
            onBlur={(e) => updateContent(element.id, e.currentTarget.textContent || "")}
            className={`outline-none whitespace-pre-wrap ${element.type.includes("button") ? "text-center w-full" : "w-full"}`}
            style={{ fontWeight: element.type === "heading" ? "bold" : "normal" }}
            suppressContentEditableWarning
          >
            {element.content}
          </div>
        )}

        {(element.type === "image" || element.type === "logo") && !elementStyles.backgroundImage && (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 bg-gray-100/30 gap-1 border border-dashed border-gray-300">
            <ImageIcon size={24}/>
          </div>
        )}

        {children.map((child) => <DraggableElement key={child.id} element={child} />)}
      </div>

      {!isPreviewMode && isSelected && !isLocked && (
        <div onMouseDown={(e) => { e.stopPropagation(); e.preventDefault(); setIsResizing(true); }} className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize bg-blue-600 rounded-tl-sm z-[9999]" />
      )}
    </div>
  );
}