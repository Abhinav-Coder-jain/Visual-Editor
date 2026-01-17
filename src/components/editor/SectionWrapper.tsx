"use client";
import { useDrop } from "react-dnd";
import { useEditorStore } from "../../app/store/useEditorStore";
import { SectionProps } from "../../app/types/editor";
import DraggableElement from "./DraggableElement";

export default function SectionWrapper({ section }: { section: SectionProps }) {
  const { currentViewport, addElementToSection, selectElement, selectedElementId } = useEditorStore();

  const isSelected = selectedElementId === section.id;

  const [{ isOver }, drop] = useDrop(() => ({
    accept: "CANVAS_ELEMENT",
    drop: (item: { type: string }, monitor) => {
      const offset = monitor.getClientOffset();
      const sectionElement = document.getElementById(section.id);
      
      if (offset && sectionElement) {
        const rect = sectionElement.getBoundingClientRect();
        const relX = offset.x - rect.left;
        const relY = offset.y - rect.top;
        addElementToSection(section.id, item.type, relX, relY);
      }
    },
    collect: (monitor) => ({ isOver: !!monitor.isOver() }),
  }), [section.id]);

  return (
    <section
      id={section.id}
      ref={drop}
      // ✅ Click for persistent selection (Panel stays open)
      onClick={(e) => {
        e.stopPropagation(); 
        selectElement(section.id);
      }}
      className={`relative w-full transition-all duration-200 ${
        isOver ? "bg-blue-500/5" : "bg-white"
      } ${isSelected ? "ring-2 ring-inset ring-purple-500 bg-purple-50/10" : "border-b border-gray-100"}`}
      style={{
        height: `${section.height_px[currentViewport]}px`,
        width: "100%", 
        position: "relative",
        cursor: "pointer",
        zIndex: isSelected ? 50 : 1 
      }}
    >
      {/* Selection Label */}
      {isSelected && (
        <div className="absolute top-0 left-0 bg-purple-500 text-white text-[8px] px-2 py-0.5 font-bold uppercase z-50 pointer-events-none">
          Section Selected
        </div>
      )}

      {section.elements.map((elId) => (
        <DraggableElement key={elId} elementId={elId} />
      ))}
    </section>
  );
}