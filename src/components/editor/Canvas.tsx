"use client";
import { useDrop } from "react-dnd";
import { useEditorStore } from "../../app/store/useEditorStore";
import SectionWrapper from "./SectionWrapper";

export default function Canvas() {
  const { sections, addSection, currentViewport, canvasWidth, selectElement } = useEditorStore();

  const [{ isOver }, drop] = useDrop(() => ({
    accept: "TOOLBAR_SECTION",
    drop: () => addSection(),
    collect: (monitor) => ({ isOver: !!monitor.isOver() }),
  }));

  return (
    <div 
      className="flex-1 w-full flex justify-center p-10 bg-[#0c0c0c] overflow-y-auto custom-scrollbar"
      onClick={() => selectElement(null)} // Deselect if clicking outside
    >
      <div 
        ref={drop}
        className={`bg-black flex flex-col transition-all duration-300 shadow-2xl ${
          isOver ? 'ring-4 ring-blue-500/20' : ''
        }`}
        style={{ 
          width: `${canvasWidth[currentViewport]}px`,
          // ✅ FIX: Allow the canvas to grow infinitely as sections stack
          height: "fit-content", 
          minHeight: "100%",
          position: "relative"
        }}
      >
        {sections.map((section) => (
          <SectionWrapper key={section.id} section={section} />
        ))}
        
        {/* ✅ INFINITE SCROLL TRIGGER: A drop zone that adds sections at the end */}
        <div 
          onClick={() => addSection()}
          className="group h-32 w-full border-2 border-dashed border-gray-100 flex flex-col items-center justify-center text-gray-300 hover:border-blue-400 hover:text-blue-400 transition-all cursor-pointer"
        >
          <span className="text-[10px] font-black uppercase tracking-widest">+ Add New Section</span>
          <p className="text-[8px] mt-1 opacity-0 group-hover:opacity-100 italic">Drop sections here to expand canvas</p>
        </div>
      </div>
    </div>
  );
}