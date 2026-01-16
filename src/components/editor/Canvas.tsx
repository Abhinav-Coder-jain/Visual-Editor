"use client";
import { useDrop } from "react-dnd";
import { useEditorStore } from "../../app/store/useEditorStore";
import { useRef } from "react";
import DraggableElement from "./DraggableElement";
export default function Canvas() {
  const { elements, addElement, currentViewport, selectElement } = useEditorStore();
  const canvasRef = useRef<HTMLDivElement>(null);

  const [{ isOver }, drop] = useDrop(() => ({
    accept: "CANVAS_ELEMENT",
    drop: (item: { type: string }, monitor) => {
      const offset = monitor.getClientOffset();
      const canvasRect = canvasRef.current?.getBoundingClientRect();

      if (offset && canvasRect) {
        const x = offset.x - canvasRect.left;
        const y = offset.y - canvasRect.top;

        // --- SMART DROP LOGIC ---
        // Find if we are dropping over a section (searching from top layer down)
        const sections = elements.filter(el => el.type.includes("section"));
        const targetSection = sections.find(s => {
          const sx = s.x[currentViewport];
          const sy = s.y[currentViewport];
          // We assume sections are 100% width (1200px) and 400px height for now
          const sw = currentViewport === "desktop" ? 1200 : currentViewport === "tablet" ? 768 : 375;
          const sh = 400; 

          return x >= sx && x <= sx + sw && y >= sy && y <= sy + sh;
        });

        if (targetSection) {
          console.log(`📥 [Smart Drop]: Item ${item.type} attached to Section ${targetSection.id.slice(0,4)}`);
          // Calculate relative position so it drops exactly where the mouse is
          const relX = x - targetSection.x[currentViewport];
          const relY = y - targetSection.y[currentViewport];
          addElement(item.type, relX, relY, targetSection.id);
        } else {
          console.log(`📍 [Canvas Drop]: Item ${item.type} placed on Root Canvas`);
          addElement(item.type, x, y);
        }
      }
    },
    collect: (monitor) => ({ isOver: !!monitor.isOver() }),
  }), [elements, currentViewport]);

  return (
    <div className="flex-1 w-full flex justify-center p-10 bg-[#0c0c0c] overflow-auto custom-scrollbar">
      <div 
        ref={(node) => { drop(node); (canvasRef as any).current = node; }}
       onClick={(e) => {
      if (e.target === e.currentTarget) {
        console.log("🌑 [Canvas]: Background clicked, clearing selection");
        selectElement(null);
      }
    }}
        className={`bg-white transition-all duration-300 shadow-2xl relative ${
          isOver ? 'ring-4 ring-blue-500/20' : ''
        }`}
        style={{ 
          width: currentViewport === "desktop" ? "1200px" : currentViewport === "tablet" ? "768px" : "375px",
          minHeight: "1200px",
          backgroundImage: 'radial-gradient(#e5e7eb 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        }}
      >
        {/* ONLY RENDER ROOT ELEMENTS: Children will be rendered inside their parents */}
        {elements
          .filter((el) => !el.parentId)
          .map((el) => (
            <DraggableElement key={el.id} element={el} />
          ))
        }
      </div>
    </div>
  );
}

