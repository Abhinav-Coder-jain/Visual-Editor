"use client";
import { useDrop } from "react-dnd";
import { useEditorStore } from "../../app/store/useEditorStore";
import { SectionProps } from "../../app/types/editor";
import DraggableElement from "./DraggableElement";
import { Trash2, Move, ChevronUp, ChevronDown, Lock } from "lucide-react";

export default function SectionWrapper({ section }: { section: SectionProps }) {
  const { 
    currentViewport, addElementToSection, selectElement, 
    selectedElementId, elements, removeSection, reorderSection 
  } = useEditorStore();

  const isSelected = selectedElementId === section.id;
  
  // ✅ Detect Layout Engine state
  const displayMode = section.displayMode?.[currentViewport];
  const isEngineSelected = !!displayMode;

  // ✅ Behavior: "scroll" (Limit 90%) or "visible" (Infinite)
  const flowBehavior = section.styles?.[currentViewport]?.flowOverflowBehavior || "scroll";

  const orderedElements = section.elements.filter(
    (id) => elements[id]?.responsive?.[currentViewport]?.mode === "ordered"
  );
  const freeElements = section.elements.filter(
    (id) => elements[id]?.responsive?.[currentViewport]?.mode === "free"
  );

  const [{ isOver }, drop] = useDrop(() => ({
    accept: "CANVAS_ELEMENT",
    canDrop: () => isEngineSelected,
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
  }), [section.id, currentViewport, isEngineSelected]);

  return (
    <section
      id={section.id}
      ref={drop} 
      onClick={(e) => { 
        e.stopPropagation(); 
        selectElement(section.id); 
      }}
      className={`relative w-full transition-all ${isOver && isEngineSelected ? "bg-blue-500/10" : ""} ${isSelected ? "z-[500] ring-2 ring-purple-500" : "z-10 border-b border-gray-100"}`}
      style={{
        // ✅ Section height remains absolute
        height: `${section.height_px?.[currentViewport] || 500}px`,
        backgroundColor: section.styles?.[currentViewport]?.backgroundColor || "#ffffff",
        overflow: "visible", 
        position: "relative",
        display: "flex",
        flexDirection: "column"
      }}
    >
      {/* SECTION TOOLBAR */}
      {isSelected && (
        <div 
          className="absolute -top-12 left-4 flex items-center bg-[#1a1a1a] rounded shadow-2xl border border-purple-500/50 overflow-hidden"
          style={{ zIndex: 9999, pointerEvents: 'auto' }}
        >
          <div className="bg-purple-600 p-2 text-white cursor-move">
            <Move size={14} />
          </div>
          <div className="flex bg-[#111]">
            <button onClick={(e) => { e.stopPropagation(); reorderSection(section.id, 'up'); }} className="p-2.5 text-purple-400 hover:bg-purple-500/20 transition-colors"><ChevronUp size={16} /></button>
            <button onClick={(e) => { e.stopPropagation(); reorderSection(section.id, 'down'); }} className="p-2.5 text-purple-400 hover:bg-purple-500/20 transition-colors border-l border-[#333]"><ChevronDown size={16} /></button>
          </div>
          <button onClick={(e) => { e.stopPropagation(); removeSection(section.id); }} className="p-2.5 text-red-500 hover:bg-red-500/20 border-l border-[#333] transition-colors"><Trash2 size={16} /></button>
        </div>
      )}

      {/* UNINITIALIZED OVERLAY */}
      {!isEngineSelected && (
        <div className="absolute inset-0 z-[100] bg-black/5 flex flex-col items-center justify-center backdrop-blur-[2px]">
          <div className="bg-[#1a1a1a] p-5 rounded-xl border border-purple-500/30 shadow-2xl flex flex-col items-center gap-3 text-center">
            <Lock className="text-purple-500" size={24} />
            <div>
              <h3 className="text-white font-bold text-xs uppercase tracking-wider">Initialize Section</h3>
              <p className="text-gray-400 text-[10px] mt-1">Select Flex or Grid in the Right Panel to begin.</p>
            </div>
          </div>
        </div>
      )}

      {/* ✅ BREATHING CONTAINER */}
      <div className="w-full h-full flex flex-col overflow-hidden pointer-events-none">
        
        {/* ZONE 1: ORDERED FLOW (Top) */}
        {isEngineSelected && displayMode !== "free" && (
          <div 
            className="ordered-zone w-full p-8 relative z-20 pointer-events-auto flex-shrink-0"
            style={{ 
              display: displayMode === 'grid' ? 'grid' : 'flex',
              flexDirection: section.styles?.[currentViewport]?.flexDirection || "row",
              flexWrap: "wrap",
              gap: section.styles?.[currentViewport]?.gap || "20px",
              justifyContent: section.styles?.[currentViewport]?.justifyContent || "flex-start",
              alignItems: section.styles?.[currentViewport]?.alignItems || "stretch",
              
              // ✅ CORRECTED LOGIC:
              // 1. Zone height grows with content (min-content)
              // 2. Physical growth always stops at 90% (maxHeight: 90%)
              // 3. 'Limit 90%' = No Scroll (hidden) | 'Infinite' = Scroll (auto)
             height: "auto", 
    maxHeight: "90%", 
    overflowY: flowBehavior === "visible" ? "auto" : "hidden",

              ...section.styles?.[currentViewport],
            }}
          >
            {orderedElements.map((elId) => (
              <DraggableElement key={elId} elementId={elId} />
            ))}
          </div>
        )}

        {/* ZONE 2: FREE SPACE (Bottom) */}
        {/* flex-1 ensures this zone fills remaining space and pulls elements up on delete */}
        <div className="free-zone relative flex-1 w-full z-10 pointer-events-auto">
          {freeElements.map((elId) => (
            <DraggableElement key={elId} elementId={elId} />
          ))}
        </div>
      </div>
    </section>
  );
}

// "use client";
// import React, { useState, useEffect, useRef } from "react"; 
// import { useDrop } from "react-dnd";
// import { useEditorStore } from "../../app/store/useEditorStore";
// import { SectionProps } from "../../app/types/editor";
// import DraggableElement from "./DraggableElement";
// import { Trash2, Move, ChevronUp, ChevronDown, Lock } from "lucide-react";

// export default function SectionWrapper({ section }: { section: SectionProps }) {
//   const { 
//     currentViewport, addElementToSection, selectElement, 
//     selectedElementId, elements, removeSection, reorderSection 
//   } = useEditorStore();

//   const isSelected = selectedElementId === section.id;
//   const displayMode = section.displayMode?.[currentViewport];
//   const isEngineSelected = !!displayMode;
//   const flowBehavior = section.styles?.[currentViewport]?.flowOverflowBehavior || "scroll";

//   // ✅ ANCHOR TRACKING: Measure the ordered zone to push free elements
//   const orderedZoneRef = useRef<HTMLDivElement>(null);
//   const [orderedHeight, setOrderedHeight] = useState(0);

//   useEffect(() => {
//     if (orderedZoneRef.current) {
//       setOrderedHeight(orderedZoneRef.current.offsetHeight);
//     }
//   }, [section.elements, currentViewport, elements]);

//   const orderedElements = section.elements.filter(
//     (id) => elements[id]?.responsive?.[currentViewport]?.mode === "ordered"
//   );
//   const freeElements = section.elements.filter(
//     (id) => elements[id]?.responsive?.[currentViewport]?.mode === "free"
//   );

//   const [{ isOver }, drop] = useDrop(() => ({
//     accept: "CANVAS_ELEMENT",
//     canDrop: () => isEngineSelected,
//     drop: (item: { type: string }, monitor) => {
//       const offset = monitor.getClientOffset();
//       const sectionElement = document.getElementById(section.id);
      
//       if (offset && sectionElement) {
//         const rect = sectionElement.getBoundingClientRect();
//         const relX = offset.x - rect.left;
//         const relY = offset.y - rect.top;
//         addElementToSection(section.id, item.type, relX, relY);
//       }
//     },
//     collect: (monitor) => ({ isOver: !!monitor.isOver() }),
//   }), [section.id, currentViewport, isEngineSelected]);

//   return (
//     <section
//       id={section.id}
//       ref={drop} 
//       onClick={(e) => { 
//         e.stopPropagation(); 
//         selectElement(section.id); 
//       }}
//       className={`relative w-full transition-all ${isOver && isEngineSelected ? "bg-blue-500/10" : ""} ${isSelected ? "z-[500] ring-2 ring-purple-500" : "z-10 border-b border-gray-100"}`}
//       style={{
//         height: `${section.height_px?.[currentViewport] || 500}px`,
//         backgroundColor: section.styles?.[currentViewport]?.backgroundColor || "#ffffff",
//         overflow: "visible", 
//         position: "relative",
//         display: "flex",
//         flexDirection: "column"
//       }}
//     >
//       {/* TOOLBAR & OVERLAY (Preserved Logic) */}
//       {isSelected && (
//         <div className="absolute -top-12 left-4 flex items-center bg-[#1a1a1a] rounded shadow-2xl border border-purple-500/50 overflow-hidden" style={{ zIndex: 9999, pointerEvents: 'auto' }}>
//           <div className="bg-purple-600 p-2 text-white cursor-move"><Move size={14} /></div>
//           <div className="flex bg-[#111]">
//             <button onClick={(e) => { e.stopPropagation(); reorderSection(section.id, 'up'); }} className="p-2.5 text-purple-400 hover:bg-purple-500/20 transition-colors"><ChevronUp size={16} /></button>
//             <button onClick={(e) => { e.stopPropagation(); reorderSection(section.id, 'down'); }} className="p-2.5 text-purple-400 hover:bg-purple-500/20 transition-colors border-l border-[#333]"><ChevronDown size={16} /></button>
//           </div>
//           <button onClick={(e) => { e.stopPropagation(); removeSection(section.id); }} className="p-2.5 text-red-500 hover:bg-red-500/20 border-l border-[#333] transition-colors"><Trash2 size={16} /></button>
//         </div>
//       )}

//       {/* BREATHING CONTAINER */}
//       <div className="w-full h-full flex flex-col overflow-hidden pointer-events-none">
        
//         {/* ZONE 1: ORDERED FLOW */}
//         {isEngineSelected && displayMode !== "free" && (
//           <div 
//             ref={orderedZoneRef}
//             className="ordered-zone w-full p-8 relative z-20 pointer-events-auto flex-shrink-0"
//             style={{ 
//               display: displayMode === 'grid' ? 'grid' : 'flex',
//               flexDirection: section.styles?.[currentViewport]?.flexDirection || "row",
//               flexWrap: "wrap",
//               gap: section.styles?.[currentViewport]?.gap || "20px",
//               justifyContent: section.styles?.[currentViewport]?.justifyContent || "flex-start",
//               alignItems: section.styles?.[currentViewport]?.alignItems || "stretch",
//               height: "auto", 
//               maxHeight: "90%", 
//               overflowY: flowBehavior === "visible" ? "auto" : "hidden",
//               ...section.styles?.[currentViewport],
//             }}
//           >
//             {orderedElements.map((elId) => (
//               <DraggableElement key={elId} elementId={elId} />
//             ))}
//           </div>
//         )}

//         {/* ZONE 2: FREE SPACE */}
//         <div className="free-zone relative flex-1 w-full z-10 pointer-events-auto">
//           {freeElements.map((elId) => {
//             const el = elements[elId];
//             const vp = el.responsive[currentViewport];
            
//             // ✅ FIX: Constrain wrapper to element's JSON width and position
//             const anchorTop = vp.anchorRef === "flow_end" ? orderedHeight : 0;

//             return (
//               <div 
//                 key={elId} 
//                 style={{ 
//                   position: 'absolute', 
//                   top: anchorTop, 
//                   left: `${vp.x_pct}%`, // Use the JSON x_pct
//                   width: `${vp.width_pct}%`, // Use the JSON width_pct
//                   height: '0px', 
//                   zIndex: el.zIndex 
//                 }}
//               >
//                 <DraggableElement elementId={elId} />
//               </div>
//             );
//           })}
//         </div>
//       </div>
//     </section>
//   );
// }