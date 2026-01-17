// "use client";
// import { useEditorStore } from "../../app/store/useEditorStore";

// import { 
//   Monitor, Tablet, Smartphone, Download, 
//   CheckCircle2, Lock, Eye, RotateCcw, RotateCw 
// } from "lucide-react";

// export default function EditorHeader() {
//   const { 
//     currentViewport, 
//     setViewport, 
//     unlockViewport, 
//     resetViewport, 
//     viewportSettings, 
//     exportProject, 
//     isPreviewMode, 
//     togglePreviewMode,
//     undo, // ✅ Injected Undo
//     redo  // ✅ Injected Redo
//   } = useEditorStore();
  
//   const isTabletOrMobile = currentViewport === 'tablet' || currentViewport === 'mobile';
//   const isIndependent = viewportSettings[currentViewport]?.isEdited;

//   return (
//     <header className="h-14 bg-[#111] border-b border-[#222] flex items-center justify-between px-6 z-[1000] shadow-xl">
//       <div className="text-[10px] font-black tracking-[0.2em] text-white uppercase italic opacity-70">
//         THE LAB V2 EDITOR
//       </div>

//       <div className="flex items-center gap-6">
//         {/* ✅ UNDO/REDO GROUP */}
//         <div className="flex items-center gap-1 bg-black p-1 rounded-lg border border-[#333] shadow-inner">
//           <button 
//             onClick={undo}
//             className="p-2 text-gray-500 hover:text-white hover:bg-[#222] rounded-md transition-all active:scale-90"
//             title="Undo (Ctrl+Z)"
//           >
//             <RotateCcw size={14}/>
//           </button>
//           <button 
//             onClick={redo}
//             className="p-2 text-gray-500 hover:text-white hover:bg-[#222] rounded-md transition-all active:scale-90"
//             title="Redo (Ctrl+Y)"
//           >
//             <RotateCw size={14}/>
//           </button>
//         </div>

//         {/* Viewport Selectors */}
//         <div className="flex bg-black p-1 rounded-lg border border-[#333] shadow-inner">
//           <button 
//             onClick={() => setViewport('desktop')} 
//             className={`p-2 rounded-md transition-all ${currentViewport === 'desktop' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}
//           >
//             <Monitor size={16}/>
//           </button>
//           <button 
//             onClick={() => setViewport('tablet')} 
//             className={`p-2 rounded-md transition-all ${currentViewport === 'tablet' ? 'bg-emerald-600 text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}
//           >
//             <Tablet size={16}/>
//           </button>
//           <button 
//             onClick={() => setViewport('mobile')} 
//             className={`p-2 rounded-md transition-all ${currentViewport === 'mobile' ? 'bg-orange-600 text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}
//           >
//             <Smartphone size={16}/>
//           </button>
//         </div>

//         {/* --- VIEWPORT INTELLIGENCE CONTROLS --- */}
//         {isTabletOrMobile && (
//           <div className="flex items-center gap-2">
//             <button 
//               onClick={() => unlockViewport(currentViewport)}
//               disabled={isIndependent}
//               className={`flex items-center gap-2 text-[9px] font-black px-4 py-2 rounded-full border tracking-widest transition-all ${
//                 isIndependent 
//                 ? "bg-orange-500/10 border-orange-500/50 text-orange-500 cursor-default" 
//                 : "border-blue-500/50 text-blue-400 hover:bg-blue-500 hover:text-white"
//               }`}
//             >
//               {isIndependent ? <Lock size={12}/> : <CheckCircle2 size={12}/>}
//               {isIndependent ? "INDEPENDENT" : "EDIT VIEWPORT"}
//             </button>

//             {isIndependent && (
//               <button 
//                 onClick={() => {
//                   if(confirm("Wipe all independent edits and reset this viewport to match Desktop?")) {
//                     resetViewport(currentViewport);
//                   }
//                 }}
//                 className="flex items-center gap-2 text-[9px] font-black px-4 py-2 rounded-full border border-red-900/50 text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-lg shadow-red-900/10"
//               >
//                 <RotateCcw size={12}/>
//                 RESET TO DESKTOP
//               </button>
//             )}
//           </div>
//         )}
//       </div>

//       <div className="flex items-center gap-3">
//         <button 
//           onClick={togglePreviewMode} 
//           className={`p-2 rounded transition-colors ${isPreviewMode ? 'text-blue-500 bg-blue-500/10' : 'text-gray-400 hover:text-white'}`}
//         >
//           <Eye size={18}/>
//         </button>
        
//         <button 
//           onClick={exportProject}
//           className="bg-white hover:bg-gray-100 text-black px-4 py-1.5 rounded text-[10px] font-black uppercase flex items-center gap-2 transition-transform active:scale-95"
//         >
//           <Download size={12}/>
//           Export Site JSON
//         </button>
//       </div>
//     </header>
//   );
// }


"use client";
import { useEditorStore } from "../../app/store/useEditorStore";
import { 
  Monitor, Tablet, Smartphone, Download, 
  RotateCcw, RotateCw, Eye 
} from "lucide-react";

export default function EditorHeader() {
  const { 
    currentViewport, 
    setViewport, 
    exportProject, 
    isPreviewMode, 
    togglePreviewMode,
    undo,
    redo,
    canvasWidth
  } = useEditorStore();

  return (
    <header className="h-14 bg-[#111] border-b border-[#222] flex items-center justify-between px-6 z-[1000] shadow-xl">
      <div className="flex items-center gap-4">
        <div className="text-[10px] font-black tracking-[0.2em] text-white uppercase italic opacity-70">
          THE LAB V2 | LIQUID POC
        </div>
        <div className="px-2 py-0.5 bg-blue-500/10 border border-blue-500/20 rounded text-[8px] text-blue-400 font-bold uppercase tracking-widest">
          {canvasWidth[currentViewport]}PX
        </div>
      </div>

      <div className="flex items-center gap-6">
        {/* Undo/Redo */}
        <div className="flex items-center gap-1 bg-black p-1 rounded-lg border border-[#333]">
          <button onClick={undo} className="p-2 text-gray-500 hover:text-white"><RotateCcw size={14}/></button>
          <button onClick={redo} className="p-2 text-gray-500 hover:text-white"><RotateCw size={14}/></button>
        </div>

        {/* Viewport Selectors */}
        <div className="flex bg-black p-1 rounded-lg border border-[#333]">
          <button 
            onClick={() => setViewport('desktop')} 
            className={`p-2 rounded-md ${currentViewport === 'desktop' ? 'bg-blue-600 text-white' : 'text-gray-500'}`}
          >
            <Monitor size={16}/>
          </button>
          <button 
            onClick={() => setViewport('tablet')} 
            className={`p-2 rounded-md ${currentViewport === 'tablet' ? 'bg-emerald-600 text-white' : 'text-gray-500'}`}
          >
            <Tablet size={16}/>
          </button>
          <button 
            onClick={() => setViewport('mobile')} 
            className={`p-2 rounded-md ${currentViewport === 'mobile' ? 'bg-orange-600 text-white' : 'text-gray-500'}`}
          >
            <Smartphone size={16}/>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button 
          onClick={togglePreviewMode} 
          className={`p-2 rounded ${isPreviewMode ? 'text-blue-500 bg-blue-500/10' : 'text-gray-400'}`}
        >
          <Eye size={18}/>
        </button>
        
        <button onClick={exportProject} className="bg-white text-black px-4 py-1.5 rounded text-[10px] font-black uppercase flex items-center gap-2">
          <Download size={12}/>
          Export JSON
        </button>
      </div>
    </header>
  );
}