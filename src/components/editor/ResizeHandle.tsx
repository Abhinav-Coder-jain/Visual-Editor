"use client";
import React, { useState, useEffect } from "react";
import { useEditorStore } from "../../app/store/useEditorStore";

interface ResizeHandleProps {
  elementId: string;
  mode: "ordered" | "free";
}

export default function ResizeHandle({ elementId, mode }: ResizeHandleProps) {
  const { updateElementDimensions } = useEditorStore();
  const [isResizing, setIsResizing] = useState(false);

  const onMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsResizing(true);
  };

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const elDom = document.getElementById(elementId);
      const zoneDom = elDom?.parentElement; 
      const sectionDom = elDom?.closest('section');
      
      if (!elDom || !zoneDom || !sectionDom) return;

      const zoneRect = zoneDom.getBoundingClientRect();
      const elRect = elDom.getBoundingClientRect();
      const sectionRect = sectionDom.getBoundingClientRect();

      // 1. Calculate raw desired dimensions in pixels
      let newWidthPx = e.clientX - elRect.left;
      let newHeightPx = e.clientY - elRect.top;

      // 2. APPLY HARD STOP CONSTRAINTS
      if (mode === "free") {
        const maxWidth = zoneRect.width - (elRect.left - zoneRect.left);
        const maxHeight = zoneRect.height - (elRect.top - zoneRect.top);
        newWidthPx = Math.min(newWidthPx, maxWidth);
        newHeightPx = Math.min(newHeightPx, maxHeight);
      } else {
        // Check if a max-height constraint is active on the container
        const style = window.getComputedStyle(zoneDom);
        if (style.maxHeight && style.maxHeight !== 'none') {
           const sectionBottomLimit = sectionRect.top + (sectionRect.height * 0.9);
           const maxAvailableHeight = sectionBottomLimit - elRect.top;
           // Prevent resizing past the 90% limit
           newHeightPx = Math.min(newHeightPx, maxAvailableHeight);
        }
      }

      // 3. Convert back to Section Percentages
      const widthPct = (newWidthPx / sectionRect.width) * 100;
      const heightPct = (newHeightPx / sectionRect.height) * 100;

      updateElementDimensions(elementId, widthPct, heightPct);
    };

    const handleMouseUp = () => setIsResizing(false);

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing, elementId, mode, updateElementDimensions]);

  return (
    <div 
      onMouseDown={onMouseDown}
      className="resize-handle absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize z-[100] flex items-center justify-center group"
    >
      <div className="w-2 h-2 bg-blue-500 rounded-full group-hover:scale-150 transition-transform shadow-sm border border-white" />
    </div>
  );
}