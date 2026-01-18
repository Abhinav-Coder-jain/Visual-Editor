// "use client";
// import React, { useState } from "react";
// import { useDrag } from "react-dnd";
// import { Layout, Type, Image as ImageIcon, MousePointer2, Box, ChevronDown, Compass, Grid, CreditCard } from "lucide-react";

// const DraggableItem = ({ type, label }: { type: string; label: string }) => {
//   const [{ isDragging }, drag] = useDrag(() => ({
//     type: "CANVAS_ELEMENT",
//     item: { type },
//     collect: (monitor) => ({ isDragging: !!monitor.isDragging() }),
//   }), [type]);

//   return (
//     <div ref={drag as any} className={`p-2 mb-2 rounded border border-[#333] bg-[#222] cursor-grab hover:border-blue-500 transition-colors text-xs flex items-center gap-2 ${isDragging ? 'opacity-50' : ''}`}>
//       <Box size={12} className="text-blue-400" /> {label}
//     </div>
//   );
// };

// const Folder = ({ title, icon: Icon, children }: any) => {
//   const [isOpen, setIsOpen] = useState(true);
//   return (
//     <div className="mb-4">
//       <button onClick={() => setIsOpen(!isOpen)} className="flex items-center justify-between w-full text-gray-400 hover:text-white mb-2">
//         <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest"><Icon size={12} /> {title}</div>
//         <ChevronDown size={12} className={`transition-transform ${isOpen ? '' : '-rotate-90'}`} />
//       </button>
//       {isOpen && <div className="pl-1">{children}</div>}
//     </div>
//   );
// };

// export default function Sidebar() {
//   return (
//     <aside className="w-64 border-r border-[#333] bg-[#1a1a1a] p-4 h-full overflow-y-auto custom-scrollbar">
//       <h2 className="text-[10px] font-bold text-gray-500 mb-6 tracking-widest uppercase">Builder Library</h2>
      
//       <Folder title="Sections" icon={Grid}>
//         <DraggableItem type="section" label="Blank Canvas" />
//         <DraggableItem type="flex-section" label="Flex Container" />
//         <DraggableItem type="grid-section" label="Grid Layout" />
//       </Folder>

//       <Folder title="Navigation" icon={Compass}>
//         <DraggableItem type="navbar" label="Sticky Navbar" />
//         <DraggableItem type="footer" label="Site Footer" />
//       </Folder>

//       <Folder title="Typography" icon={Type}>
//         <DraggableItem type="heading" label="Main Heading" />
//         <DraggableItem type="paragraph" label="Body Text" />
//       </Folder>

//       <Folder title="Media" icon={ImageIcon}>
//         <DraggableItem type="image" label="Image Block" />
//         <DraggableItem type="video" label="Video Player" />
//       </Folder>

//       <Folder title="Actions" icon={MousePointer2}>
//         <DraggableItem type="button-primary" label="Primary Button" />
//         <DraggableItem type="button-secondary" label="Outline Button" /> {/* ✅ RESTORED */}
//         <DraggableItem type="anchor" label="Text Link" />
//       </Folder>

//       <Folder title="Components" icon={CreditCard}>
//         <DraggableItem type="card" label="Info Card" />
//         <DraggableItem type="pricing" label="Pricing Table" />
//       </Folder>
//     </aside>
//   );
// }"use client";
import React, { useState } from "react";
import { useDrag } from "react-dnd";
import { 
  Type, Image as ImageIcon, MousePointer2, Box, 
  ChevronDown, Grid, Compass, CreditCard, Video 
} from "lucide-react";

// ✅ Helper component for draggable library items
const DraggableItem = ({ type, label, isSection = false }: { type: string; label: string; isSection?: boolean }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    // Sections use a different drop target than elements
    type: isSection ? "TOOLBAR_SECTION" : "CANVAS_ELEMENT",
    item: { type },
    collect: (monitor) => ({ isDragging: !!monitor.isDragging() }),
  }), [type, isSection]);

  return (
    <div 
      ref={drag as any} 
      className={`p-2 mb-2 rounded border border-[#333] bg-[#222] cursor-grab hover:border-blue-500 transition-colors text-xs flex items-center gap-2 ${isDragging ? 'opacity-50' : ''}`}
    >
      <Box size={12} className={isSection ? "text-purple-400" : "text-blue-400"} /> 
      {label}
    </div>
  );
};

// ✅ Collapsible Folder UI for categorized library
const Folder = ({ title, icon: Icon, children }: any) => {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <div className="mb-4">
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="flex items-center justify-between w-full text-gray-400 hover:text-white mb-2"
      >
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest">
          <Icon size={12} /> {title}
        </div>
        <ChevronDown size={12} className={`transition-transform ${isOpen ? '' : '-rotate-90'}`} />
      </button>
      {isOpen && <div className="pl-1">{children}</div>}
    </div>
  );
};

export default function Sidebar() {
  return (
    <aside className="w-64 border-r border-[#333] bg-[#1a1a1a] p-4 h-full overflow-y-auto custom-scrollbar">
      <h2 className="text-[10px] font-bold text-gray-500 mb-6 tracking-widest uppercase italic opacity-50">Builder Library</h2>
      
      {/* --- 1. CANVAS STRUCTURE --- */}
      <Folder title="Canvas Structure" icon={Grid}>
        <DraggableItem type="flex" label="Flow Section (Flex/Grid)" isSection />
        <DraggableItem type="free" label="Free Section (Layered)" isSection />
      </Folder>

      {/* --- 2. NAVIGATION (Restored) --- */}
      <Folder title="Navigation" icon={Compass}>
        <DraggableItem type="navbar" label="Sticky Navbar" />
        <DraggableItem type="footer" label="Site Footer" />
      </Folder>

      {/* --- 3. TYPOGRAPHY --- */}
      <Folder title="Typography" icon={Type}>
        <DraggableItem type="heading" label="Main Heading" />
        <DraggableItem type="paragraph" label="Body Text" />
      </Folder>

      {/* --- 4. MEDIA (Restored Video) --- */}
      <Folder title="Media" icon={ImageIcon}>
        <DraggableItem type="image" label="Image Block" />
        <DraggableItem type="video" label="Video Player" />
      </Folder>

      {/* --- 5. ACTIONS (Restored Secondary) --- */}
      <Folder title="Actions" icon={MousePointer2}>
        <DraggableItem type="button-primary" label="Primary Button" />
        <DraggableItem type="button-secondary" label="Outline Button" />
        <DraggableItem type="anchor" label="Text Link" />
      </Folder>

      {/* --- 6. COMPONENTS (Restored Pricing/Cards) --- */}
      <Folder title="Components" icon={CreditCard}>
        <DraggableItem type="card" label="Info Card" />
        <DraggableItem type="pricing" label="Pricing Table" />
      </Folder>
    </aside>
  );
}