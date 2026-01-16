"use client";
import { useDrop } from "react-dnd";
import { useEditorStore } from "../../app/store/useEditorStore";
import { useRef } from "react";
import DraggableElement from "./DraggableElement";

export default function Canvas() {
  const { elements, addElement, currentViewport, selectElement, canvasHeight, updateCanvasHeight } = useEditorStore();
  const canvasRef = useRef<HTMLDivElement>(null);

  const [{ isOver }, drop] = useDrop(() => ({
    accept: "CANVAS_ELEMENT",
    drop: (item: { type: string }, monitor) => {
      const offset = monitor.getClientOffset();
      const canvasRect = canvasRef.current?.getBoundingClientRect();

      if (offset && canvasRect) {
        const x = offset.x - canvasRect.left;
        const y = offset.y - canvasRect.top;

        const sections = elements.filter(el => el.type.includes("section"));
        const targetSection = sections.find(s => {
          const sx = s.x[currentViewport];
          const sy = s.y[currentViewport];
          const sw = currentViewport === "desktop" ? 1200 : currentViewport === "tablet" ? 768 : 375;
          const sh = 400; 
          return x >= sx && x <= sx + sw && y >= sy && y <= sy + sh;
        });

        // ✅ Update canvas height based on drop position
        const dropHeight = item.type.includes("section") ? 400 : 100;

        if (targetSection) {
          const relX = x - targetSection.x[currentViewport];
          const relY = y - targetSection.y[currentViewport];
          addElement(item.type, relX, relY, targetSection.id);
          updateCanvasHeight(currentViewport, targetSection.y[currentViewport] + relY + dropHeight);
        } else {
          addElement(item.type, x, y);
          updateCanvasHeight(currentViewport, y + dropHeight);
        }
      }
    },
    collect: (monitor) => ({ isOver: !!monitor.isOver() }),
  }), [elements, currentViewport]);

  return (
    <div className="flex-1 w-full flex justify-center p-10 bg-[#0c0c0c] overflow-y-auto custom-scrollbar h-[calc(100vh-56px)]">
      <div 
        ref={(node) => { drop(node); (canvasRef as any).current = node; }}
        onClick={(e) => { if (e.target === e.currentTarget) selectElement(null); }}
        className={`bg-white transition-all duration-300 shadow-2xl relative ${isOver ? 'ring-4 ring-blue-500/20' : ''}`}
        style={{ 
          width: currentViewport === "desktop" ? "1200px" : currentViewport === "tablet" ? "768px" : "375px",
          // ✅ FIX: Use real dynamic height from store
        height: `${useEditorStore.getState().canvasHeight[currentViewport]}px`,
          backgroundImage: 'radial-gradient(#e5e7eb 1px, transparent 1px)',
          backgroundSize: '20px 20px',
          position: "relative"
        }}
      >
        {elements.filter((el) => !el.parentId).map((el) => <DraggableElement key={el.id} element={el} />)}
      </div>
    </div>
  );
}