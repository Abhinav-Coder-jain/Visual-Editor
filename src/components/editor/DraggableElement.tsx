"use client";
import React, { useState, useEffect, useRef } from "react";
import { useEditorStore } from "../../app/store/useEditorStore";
import { CanvasElement } from "../../app/types/editor";
import { Trash2, Move, Unlock, Image as ImageIcon, Video } from "lucide-react";

export default function DraggableElement({ element }: { element: CanvasElement }) {
  const { 
    elements, updateElementPosition, selectElement, selectedElementId, 
    currentViewport, removeElement, isPreviewMode, breakElementFree, updateDimensions, updateContent 
  } = useEditorStore();

  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const isSelected = selectedElementId === element.id;
  const children = elements.filter(el => el.parentId === element.id);
  const parent = elements.find(el => el.id === element.parentId);
  const parentStyles = parent?.styles[currentViewport] || {};
  const isFlowMode = parentStyles.display === "flex" || parentStyles.display === "grid";
  const elementStyles = element.styles[currentViewport] || {};

  const shouldPinInside = !!element.parentId || element.y[currentViewport] < 50;

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isPreviewMode || (e.target as HTMLElement).closest('.action-button') || (e.target as HTMLElement).isContentEditable) return;
    e.stopPropagation();
    selectElement(element.id);
    if (!isFlowMode) {
      setIsDragging(true);
      setStartPos({ x: e.clientX - element.x[currentViewport], y: e.clientY - element.y[currentViewport] });
    }
  };

  const handleResizeMouseDown = (e: React.MouseEvent) => { e.stopPropagation(); e.preventDefault(); setIsResizing(true); };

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

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      style={{
        position: isFlowMode ? "relative" : "absolute",
        left: isFlowMode ? "auto" : element.x[currentViewport],
        top: isFlowMode ? "auto" : element.y[currentViewport],
        width: element.width[currentViewport],
        height: element.height[currentViewport],
        zIndex: isSelected ? 1000 : 10,
        cursor: isPreviewMode ? "default" : isFlowMode ? "pointer" : isDragging ? "grabbing" : "grab",
      }}
      className={`group transition-all ${!isPreviewMode && isSelected ? "ring-2 ring-blue-500 shadow-xl" : ""}`}
    >
      {!isPreviewMode && isSelected && (
        <div className={`absolute flex items-center bg-[#1a1a1a] border border-[#333] rounded shadow-2xl z-[9999] action-button ${shouldPinInside ? "top-1 left-1" : "-top-11"}`}>
          <div className="bg-blue-600 p-2 text-white"><Move size={12} /></div>
          {element.parentId && <button onClick={(e) => { e.stopPropagation(); breakElementFree(element.id); }} className="p-2 text-orange-400 border-l border-[#222]"><Unlock size={14} /></button>}
          <button onClick={(e) => { e.stopPropagation(); removeElement(element.id); }} className="p-2 text-red-500 hover:bg-[#222] border-l border-[#222]"><Trash2 size={14} /></button>
        </div>
      )}

      <div 
        className={`w-full h-full relative overflow-hidden ${element.type.includes("section") && !isPreviewMode ? "border-2 border-dashed border-[#333]" : ""}`}
        style={{
          display: elementStyles.display,
          flexDirection: elementStyles.flexDirection,
          justifyContent: elementStyles.justifyContent,
          alignItems: elementStyles.alignItems,
          textAlign: elementStyles.textAlign as any,
          backgroundColor: elementStyles.backgroundType === "image" ? "transparent" : elementStyles.backgroundColor,
          backgroundImage: elementStyles.backgroundType === "image" ? elementStyles.backgroundImage : "none",
          backgroundSize: "cover",
          backgroundPosition: "center",
          borderRadius: elementStyles.borderRadius || "0px",
          color: elementStyles.color,
          fontSize: elementStyles.fontSize,
          gap: elementStyles.gap || "12px",
          padding: elementStyles.padding || (element.type.includes("section") ? "20px" : "0px"),
          ...elementStyles 
        }}
      >
        {/* ✅ EDITABLE LABELS FOR ALL ACTIONS */}
        {["heading", "paragraph", "button-primary", "button-secondary", "pricing", "anchor"].includes(element.type) && (
          <div 
            contentEditable={!isPreviewMode} 
            onBlur={(e) => updateContent(element.id, e.currentTarget.textContent || "")}
            className={`outline-none whitespace-pre-wrap ${element.type.includes("button") ? "text-center w-full" : "w-full"}`}
            style={{ fontWeight: element.type === "heading" ? "bold" : "normal" }}
            suppressContentEditableWarning
          >
            {element.content}
          </div>
        )}

        {/* ✅ RESTORED IMAGE PLACEHOLDER ICON */}
        {(element.type === "image" || element.type === "logo") && !elementStyles.backgroundImage && (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 bg-gray-100/30 gap-1 border border-dashed border-gray-300">
            <ImageIcon size={24}/>
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Image</span>
          </div>
        )}

        {element.type === "video" && (
          <div className="w-full h-full bg-black">
            {elementStyles.videoSrc ? <video src={elementStyles.videoSrc} className="w-full h-full object-cover" controls={isPreviewMode} autoPlay muted loop /> : <div className="w-full h-full flex items-center justify-center text-gray-500"><Video size={32}/></div>}
          </div>
        )}

        {children.map((child) => <DraggableElement key={child.id} element={child} />)}
      </div>

      {!isPreviewMode && isSelected && (
        <div onMouseDown={handleResizeMouseDown} className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize bg-blue-600 rounded-tl-sm z-[9999]" />
      )}
    </div>
  );
}