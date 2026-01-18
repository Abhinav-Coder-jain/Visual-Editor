// // "use client";
// // import { useEditorStore } from "../../app/store/useEditorStore";
// // import { 
// //   Monitor, Tablet, Smartphone, Maximize, Palette, Layers, 
// //   Type, Upload, Image as ImageIcon, AlignLeft, Video, Link as LinkIcon 
// // } from "lucide-react";

// // export default function PropertyPanel() {
// //   const { elements, selectedElementId, currentViewport, updateStyles, updateDimensions, updateContent } = useEditorStore();
// //   const selectedElement = elements.find((el) => el.id === selectedElementId);

// //   // Fallback UI when no element is selected
// //   if (!selectedElement) return (
// //     <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-[#333] rounded-xl p-4 text-center">
// //       <p className="text-gray-500 text-xs italic">Select an element to edit properties</p>
// //     </div>
// //   );

// //   const currentStyles = selectedElement.styles[currentViewport] || {};
  
// //   // Logic checks for contextual panels
// //   const isText = ["heading", "paragraph", "button-primary", "button-secondary", "pricing", "anchor"].includes(selectedElement.type);
// //   const isVideo = selectedElement.type === "video";
// //   const isLink = selectedElement.type === "anchor";
// //   const isMedia = ["image", "logo", "video"].includes(selectedElement.type);

// //   const handleStyleChange = (prop: string, value: string) => updateStyles(selectedElement.id, { [prop]: value });

// //   // Universal Media Handler (Backgrounds & Video Elements)
// //   const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>, isVideoFile = false) => {
// //     const file = e.target.files?.[0];
// //     if (file) {
// //       const reader = new FileReader();
// //       reader.onloadend = () => {
// //         if (isVideoFile) {
// //           handleStyleChange("videoSrc", reader.result as string);
// //         } else {
// //           handleStyleChange("backgroundImage", `url(${reader.result})`);
// //           handleStyleChange("backgroundType", "image");
// //         }
// //       };
// //       reader.readAsDataURL(file);
// //     }
// //   };

// //   return (
// //     <div className="space-y-6 p-4 text-gray-300 animate-in fade-in slide-in-from-right-4 duration-300 overflow-y-auto h-full pb-20 custom-scrollbar">
      
// //       {/* --- 1. VIEWPORT HEADER --- */}
// //       <div className="flex items-center gap-2 bg-[#1a1a1a] p-3 rounded border border-[#333]">
// //         {currentViewport === 'desktop' ? <Monitor size={14} className="text-blue-400"/> : 
// //          currentViewport === 'tablet' ? <Tablet size={14} className="text-emerald-400"/> : 
// //          <Smartphone size={14} className="text-orange-400"/>}
// //         <span className="text-[10px] font-bold uppercase tracking-wider">{currentViewport} settings</span>
// //       </div>

// //       {/* --- 2. UNIVERSAL BACKGROUND SYSTEM --- */}
// //       <div className="p-4 bg-[#1a1a1a] rounded border border-[#222] space-y-4">
// //         <h3 className="text-[10px] font-bold text-purple-400 uppercase tracking-widest flex items-center gap-2">
// //           <Palette size={12}/> Background
// //         </h3>
// //         <div className="flex bg-[#111] p-1 rounded border border-[#333]">
// //           <button 
// //             onClick={() => handleStyleChange("backgroundType", "color")} 
// //             className={`flex-1 py-1 text-[9px] font-bold rounded transition-all ${currentStyles.backgroundType !== 'image' ? 'bg-[#333] text-white' : 'text-gray-500 hover:text-gray-300'}`}
// //           >
// //             COLOR
// //           </button>
// //           <button 
// //             onClick={() => handleStyleChange("backgroundType", "image")} 
// //             className={`flex-1 py-1 text-[9px] font-bold rounded transition-all ${currentStyles.backgroundType === 'image' ? 'bg-[#333] text-white' : 'text-gray-500 hover:text-gray-300'}`}
// //           >
// //             IMAGE
// //           </button>
// //         </div>
        
// //         {currentStyles.backgroundType === "image" ? (
// //           <label className="flex flex-col items-center justify-center w-full h-20 border-2 border-dashed border-[#333] rounded cursor-pointer hover:bg-[#222] transition-colors">
// //              <Upload size={16} className="text-gray-500" />
// //              <p className="text-[8px] uppercase font-bold text-gray-500 mt-1">Upload BG Image</p>
// //              <input type="file" className="hidden" accept="image/*" onChange={(e) => handleMediaUpload(e)} />
// //           </label>
// //         ) : (
// //           <div className="flex gap-2">
// //             <input 
// //               type="color" 
// //               value={currentStyles.backgroundColor || "#ffffff"} 
// //               onChange={(e) => handleStyleChange("backgroundColor", e.target.value)} 
// //               className="w-10 h-8 cursor-pointer rounded bg-[#111] border-[#333]" 
// //             />
// //             <input 
// //               type="text" 
// //               value={currentStyles.backgroundColor || ""} 
// //               onChange={(e) => handleStyleChange("backgroundColor", e.target.value)} 
// //               className="flex-1 bg-[#111] border border-[#333] p-1 text-[11px] rounded uppercase outline-none focus:border-blue-500" 
// //               placeholder="#HEX"
// //             />
// //           </div>
// //         )}
// //       </div>

// //       {/* --- 3. MEDIA MANAGER (Specific for Video elements) --- */}
// //       {isVideo && (
// //         <div className="p-4 bg-[#1a1a1a] rounded border border-[#222] space-y-4">
// //           <h3 className="text-[10px] font-bold text-yellow-500 uppercase tracking-widest flex items-center gap-2">
// //             <Video size={12}/> Video Manager
// //           </h3>
// //           <label className="flex flex-col items-center justify-center w-full h-20 border-2 border-dashed border-[#333] rounded cursor-pointer hover:bg-[#222]">
// //              <Upload size={16} className="text-gray-500" />
// //              <p className="text-[8px] uppercase font-bold text-gray-500 mt-1">Upload Video</p>
// //              <input type="file" className="hidden" accept="video/*" onChange={(e) => handleMediaUpload(e, true)} />
// //           </label>
// //         </div>
// //       )}

// //       {/* --- 4. CONTENT & TYPOGRAPHY --- */}
// //       {isText && (
// //         <div className="p-4 bg-[#1a1a1a] rounded border border-[#222] space-y-4">
// //           <h3 className="text-[10px] font-bold text-orange-400 uppercase tracking-widest flex items-center gap-2">
// //             <AlignLeft size={12}/> Content & Text
// //           </h3>
// //           <div className="space-y-3">
// //             <div className="space-y-1">
// //               <label className="text-[8px] text-gray-500 uppercase font-bold">Text Content</label>
// //               <textarea 
// //                 value={selectedElement.content || ""} 
// //                 onChange={(e) => updateContent(selectedElement.id, e.target.value)} 
// //                 className="w-full bg-[#111] border border-[#333] p-2 text-xs rounded min-h-[60px] focus:border-blue-500 outline-none resize-none" 
// //               />
// //             </div>
            
// //             {isLink && (
// //               <div className="space-y-1">
// //                 <label className="text-[8px] text-gray-500 uppercase font-bold">Link URL</label>
// //                 <div className="flex items-center gap-2 bg-[#111] border border-[#333] rounded px-2">
// //                   <LinkIcon size={10} className="text-gray-500" />
// //                   <input 
// //                     type="text" 
// //                     value={currentStyles.href || ""} 
// //                     onChange={(e) => handleStyleChange("href", e.target.value)} 
// //                     className="bg-transparent border-none text-xs p-1.5 w-full outline-none" 
// //                     placeholder="https://..."
// //                   />
// //                 </div>
// //               </div>
// //             )}

// //             <div className="grid grid-cols-2 gap-3">
// //                <div className="space-y-1">
// //                  <label className="text-[8px] text-gray-500 uppercase font-bold">Font Size</label>
// //                  <input type="text" value={currentStyles.fontSize || ""} onChange={(e) => handleStyleChange("fontSize", e.target.value)} className="w-full bg-[#111] border border-[#333] p-1.5 text-xs rounded" placeholder="16px" />
// //                </div>
// //                <div className="space-y-1">
// //                  <label className="text-[8px] text-gray-500 uppercase font-bold">Text Color</label>
// //                  <input type="color" value={currentStyles.color || "#000000"} onChange={(e) => handleStyleChange("color", e.target.value)} className="w-full h-8 rounded bg-[#111] border border-[#333] cursor-pointer" />
// //                </div>
// //             </div>

// //             <div className="space-y-1">
// //               <label className="text-[8px] text-gray-500 uppercase font-bold">Alignment</label>
// //               <select value={currentStyles.textAlign || "left"} onChange={(e) => handleStyleChange("textAlign", e.target.value)} className="w-full bg-[#111] border border-[#333] p-1.5 text-xs rounded outline-none">
// //                 <option value="left">Left</option>
// //                 <option value="center">Center</option>
// //                 <option value="right">Right</option>
// //               </select>
// //             </div>
// //           </div>
// //         </div>
// //       )}

// //       {/* --- 5. SIZE, SPACING & CORNERS --- */}
// //       <div className="p-4 bg-[#1a1a1a] rounded border border-[#222] space-y-4">
// //         <h3 className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-2">
// //           <Maximize size={12}/> Layout Details
// //         </h3>
// //         <div className="grid grid-cols-2 gap-3">
// //           <div className="space-y-1">
// //             <label className="text-[8px] text-gray-500 uppercase">Width</label>
// //             <input type="text" value={selectedElement.width[currentViewport] || ""} onChange={(e) => updateDimensions(selectedElement.id, e.target.value, selectedElement.height[currentViewport])} className="w-full bg-[#111] border border-[#333] p-1.5 text-xs rounded" />
// //           </div>
// //           <div className="space-y-1">
// //             <label className="text-[8px] text-gray-500 uppercase">Height</label>
// //             <input type="text" value={selectedElement.height[currentViewport] || ""} onChange={(e) => updateDimensions(selectedElement.id, selectedElement.width[currentViewport], e.target.value)} className="w-full bg-[#111] border border-[#333] p-1.5 text-xs rounded" />
// //           </div>
// //           <div className="space-y-1">
// //             <label className="text-[8px] text-gray-500 uppercase">Padding</label>
// //             <input type="text" value={currentStyles.padding || ""} onChange={(e) => handleStyleChange("padding", e.target.value)} className="w-full bg-[#111] border border-[#333] p-1.5 text-xs rounded" placeholder="10px" />
// //           </div>
// //           <div className="space-y-1">
// //             <label className="text-[8px] text-gray-500 uppercase">Radius</label>
// //             <input type="text" value={currentStyles.borderRadius || ""} onChange={(e) => handleStyleChange("borderRadius", e.target.value)} className="w-full bg-[#111] border border-[#333] p-1.5 text-xs rounded" placeholder="8px" />
// //           </div>
// //           <div className="space-y-1 col-span-2">
// //             <label className="text-[8px] text-gray-500 uppercase">Gap (Flex/Grid)</label>
// //             <input type="text" value={currentStyles.gap || ""} onChange={(e) => handleStyleChange("gap", e.target.value)} className="w-full bg-[#111] border border-[#333] p-1.5 text-xs rounded" placeholder="15px" />
// //           </div>
// //         </div>
// //       </div>

// //       {/* --- 6. LAYOUT ENGINE (Flex/Grid Alignment) --- */}
// //       <div className="space-y-4 pt-4 border-t border-[#222]">
// //         <h3 className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Display Mode</h3>
// //         <div className="grid grid-cols-3 gap-2">
// //           <button onClick={() => handleStyleChange("display", "block")} className={`p-2 rounded border text-[9px] font-bold transition-all ${currentStyles.display !== 'flex' && currentStyles.display !== 'grid' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-[#111] border-[#333] text-gray-500'}`}>FREE</button>
// //           <button onClick={() => handleStyleChange("display", "flex")} className={`p-2 rounded border text-[9px] font-bold transition-all ${currentStyles.display === 'flex' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-[#111] border-[#333] text-gray-500'}`}>FLEX</button>
// //           <button onClick={() => handleStyleChange("display", "grid")} className={`p-2 rounded border text-[9px] font-bold transition-all ${currentStyles.display === 'grid' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-[#111] border-[#333] text-gray-500'}`}>GRID</button>
// //         </div>

// //         {/* Dynamic Flex Properties */}
// //         {currentStyles.display === "flex" && (
// //           <div className="grid grid-cols-2 gap-3 p-3 bg-[#111] rounded border border-[#222] animate-in slide-in-from-top-2 duration-200">
// //             <div className="space-y-1">
// //               <label className="text-[8px] text-gray-500 uppercase">Direction</label>
// //               <select value={currentStyles.flexDirection || "row"} onChange={(e) => handleStyleChange("flexDirection", e.target.value)} className="w-full bg-[#111] border border-[#333] p-1 text-[11px] rounded outline-none">
// //                 <option value="row">Row</option>
// //                 <option value="column">Column</option>
// //               </select>
// //             </div>
// //             <div className="space-y-1">
// //               <label className="text-[8px] text-gray-500 uppercase">Justify</label>
// //               <select value={currentStyles.justifyContent || "flex-start"} onChange={(e) => handleStyleChange("justifyContent", e.target.value)} className="w-full bg-[#111] border border-[#333] p-1 text-[11px] rounded outline-none">
// //                 <option value="flex-start">Start</option>
// //                 <option value="center">Center</option>
// //                 <option value="space-between">Between</option>
// //                 <option value="flex-end">End</option>
// //               </select>
// //             </div>
// //             <div className="space-y-1">
// //               <label className="text-[8px] text-gray-500 uppercase">Align</label>
// //               <select value={currentStyles.alignItems || "stretch"} onChange={(e) => handleStyleChange("alignItems", e.target.value)} className="w-full bg-[#111] border border-[#333] p-1 text-[11px] rounded outline-none">
// //                 <option value="stretch">Stretch</option>
// //                 <option value="center">Center</option>
// //                 <option value="flex-start">Top</option>
// //                 <option value="flex-end">Bottom</option>
// //               </select>
// //             </div>
// //             <div className="space-y-1">
// //               <label className="text-[8px] text-gray-500 uppercase">Wrap</label>
// //               <select value={currentStyles.flexWrap || "nowrap"} onChange={(e) => handleStyleChange("flexWrap", e.target.value)} className="w-full bg-[#111] border border-[#333] p-1 text-[11px] rounded outline-none">
// //                 <option value="nowrap">No Wrap</option>
// //                 <option value="wrap">Wrap</option>
// //               </select>
// //             </div>
// //           </div>
// //         )}

// //         {/* Dynamic Grid Properties */}
// //         {currentStyles.display === "grid" && (
// //           <div className="space-y-2 p-3 bg-[#111] rounded border border-[#222] animate-in slide-in-from-top-2 duration-200">
// //             <label className="text-[8px] text-gray-500 uppercase font-bold">Column Config (fr)</label>
// //             <input 
// //               type="text" 
// //               value={currentStyles.gridTemplateColumns || ""} 
// //               onChange={(e) => handleStyleChange("gridTemplateColumns", e.target.value)} 
// //               placeholder="e.g. 1fr 1fr 1fr" 
// //               className="w-full bg-[#111] border border-[#333] p-1.5 text-[11px] rounded outline-none focus:border-blue-500" 
// //             />
// //           </div>
// //         )}
// //       </div>
// //     </div>
// //   );
// // }
"use client";
import { useEditorStore } from "../../app/store/useEditorStore";
import { 
  Maximize, Palette, Layout, Grid as GridIcon, 
  AlignLeft, MousePointer2, Layers, Monitor, 
  Tablet, Smartphone, Type, Upload, Video, Link as LinkIcon 
} from "lucide-react";

export default function PropertyPanel() {
  const { 
    elements, sections, selectedElementId, currentViewport, 
    updateStyles, updateContent, updateSectionHeight, updateSectionDisplay 
  } = useEditorStore();

  const selectedElement = selectedElementId ? elements[selectedElementId] : null;
  const selectedSection = !selectedElement ? sections.find(s => s.id === selectedElementId) : null;

  if (!selectedElement && !selectedSection) return (
    <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-[#333] rounded-xl p-4 text-center">
      <p className="text-gray-500 text-xs italic">Select an element or section to edit</p>
    </div>
  );

  const currentStyles = selectedSection 
    ? (selectedSection.styles?.[currentViewport] || {}) 
    : (selectedElement?.styles?.[currentViewport] || {});

  const isText = selectedElement && ["heading", "paragraph", "button-primary", "button-secondary", "anchor"].includes(selectedElement.type);
  const isLink = selectedElement?.type === "anchor";

  const handleStyleChange = (prop: string, value: string) => {
    updateStyles(selectedElementId!, { [prop]: value });
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateStyles(selectedElementId!, { 
          backgroundImage: `url(${reader.result})`,
          backgroundType: "image"
        });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6 p-4 text-gray-300 overflow-y-auto h-full pb-20 custom-scrollbar">
      {/* 1. VIEWPORT INDICATOR */}
      <div className="flex items-center gap-2 bg-purple-900/20 p-3 rounded border border-purple-500/30">
        {currentViewport === 'desktop' && <Monitor size={14} className="text-blue-400"/>}
        {currentViewport === 'tablet' && <Tablet size={14} className="text-emerald-400"/>}
        {currentViewport === 'mobile' && <Smartphone size={14} className="text-orange-400"/>}
        <span className="text-[10px] font-bold uppercase tracking-widest text-purple-200">
          Target: {currentViewport.toUpperCase()} Branch
        </span>
      </div>

      {/* 2. SECTION SETTINGS */}
      {selectedSection && (
        <div className="space-y-4">
          <div className="p-4 bg-[#1a1a1a] rounded border border-[#222] space-y-2">
            <h3 className="text-[10px] font-bold text-purple-400 uppercase tracking-widest flex items-center gap-2">
              <Maximize size={12}/> Section Height (px)
            </h3>
            <input 
              type="number" 
              value={selectedSection.height_px[currentViewport]} 
              onChange={(e) => updateSectionHeight(selectedSection.id, parseInt(e.target.value))}
              className="w-full bg-[#111] border border-[#333] p-2 rounded text-xs text-purple-400 font-mono outline-none"
            />
          </div>

          <div className="p-4 bg-[#1a1a1a] rounded border border-[#222] space-y-4">
            <h3 className="text-[10px] font-bold text-blue-400 uppercase tracking-widest flex items-center gap-2">
              <GridIcon size={12}/> Display Engine
            </h3>
            <div className="flex gap-2 bg-[#111] p-1 rounded border border-[#333]">
              <button 
                onClick={() => updateSectionDisplay(selectedSection.id, "flex")}
                className={`flex-1 py-1 rounded text-[9px] font-bold transition-colors ${selectedSection.displayMode[currentViewport] === 'flex' ? 'bg-blue-600 text-white' : 'text-gray-500'}`}
              >FLEX</button>
              <button 
                onClick={() => updateSectionDisplay(selectedSection.id, "grid")}
                className={`flex-1 py-1 rounded text-[9px] font-bold transition-colors ${selectedSection.displayMode[currentViewport] === 'grid' ? 'bg-blue-600 text-white' : 'text-gray-500'}`}
              >GRID</button>
            </div>

            {/* RESTORED FLEX PROPERTIES */}
            {selectedSection.displayMode[currentViewport] === "flex" && (
              <div className="grid grid-cols-2 gap-3 p-3 bg-[#111] rounded border border-[#222] animate-in fade-in duration-200">
                <div className="space-y-1">
                  <label className="text-[8px] text-gray-500 uppercase">Direction</label>
                  <select value={currentStyles.flexDirection || "row"} onChange={(e) => handleStyleChange("flexDirection", e.target.value)} className="w-full bg-[#111] border border-[#333] p-1 text-[11px] rounded outline-none">
                    <option value="row">Row</option>
                    <option value="column">Column</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[8px] text-gray-500 uppercase">Justify</label>
                  <select value={currentStyles.justifyContent || "flex-start"} onChange={(e) => handleStyleChange("justifyContent", e.target.value)} className="w-full bg-[#111] border border-[#333] p-1 text-[11px] rounded outline-none">
                    <option value="flex-start">Start</option>
                    <option value="center">Center</option>
                    <option value="space-between">Between</option>
                    <option value="flex-end">End</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[8px] text-gray-500 uppercase">Align</label>
                  <select value={currentStyles.alignItems || "stretch"} onChange={(e) => handleStyleChange("alignItems", e.target.value)} className="w-full bg-[#111] border border-[#333] p-1 text-[11px] rounded outline-none">
                    <option value="stretch">Stretch</option>
                    <option value="center">Center</option>
                    <option value="flex-start">Top</option>
                    <option value="flex-end">Bottom</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[8px] text-gray-500 uppercase">Gap (%)</label>
                  <input type="text" value={currentStyles.gap || ""} placeholder="5%" onChange={(e) => handleStyleChange("gap", e.target.value)} className="w-full bg-[#111] border border-[#333] p-1 text-[11px] rounded outline-none" />
                </div>
              </div>
            )}

            {/* RESTORED GRID PROPERTIES */}
            {selectedSection.displayMode[currentViewport] === "grid" && (
              <div className="space-y-2 p-3 bg-[#111] rounded border border-[#222]">
                <label className="text-[8px] text-gray-500 uppercase font-bold">Columns (fr)</label>
                <input 
                  type="text" 
                  value={currentStyles.gridTemplateColumns || ""} 
                  onChange={(e) => handleStyleChange("gridTemplateColumns", e.target.value)} 
                  placeholder="e.g. 1fr 1fr" 
                  className="w-full bg-[#111] border border-[#333] p-1.5 text-[11px] rounded outline-none" 
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. UNIVERSAL BACKGROUND SYSTEM */}
      <div className="p-4 bg-[#1a1a1a] rounded border border-[#222] space-y-4">
        <h3 className="text-[10px] font-bold text-orange-400 uppercase tracking-widest flex items-center gap-2">
          <Palette size={12}/> Appearance
        </h3>
        <div className="flex bg-[#111] p-1 rounded border border-[#333]">
          <button onClick={() => handleStyleChange("backgroundType", "color")} className={`flex-1 py-1 text-[8px] font-bold rounded ${currentStyles.backgroundType !== 'image' ? 'bg-[#333] text-white' : 'text-gray-500'}`}>COLOR</button>
          <button onClick={() => handleStyleChange("backgroundType", "image")} className={`flex-1 py-1 text-[8px] font-bold rounded ${currentStyles.backgroundType === 'image' ? 'bg-[#333] text-white' : 'text-gray-500'}`}>IMAGE</button>
        </div>
        
        {currentStyles.backgroundType === "image" ? (
          <label className="flex flex-col items-center justify-center w-full h-16 border-2 border-dashed border-[#333] rounded cursor-pointer hover:bg-[#222]">
             <Upload size={14} className="text-gray-500" />
             <p className="text-[8px] uppercase font-bold text-gray-500 mt-1">Upload BG</p>
             <input type="file" className="hidden" accept="image/*" onChange={handleMediaUpload} />
          </label>
        ) : (
          <input 
            type="color" 
            value={currentStyles.backgroundColor || "#ffffff"} 
            onChange={(e) => handleStyleChange("backgroundColor", e.target.value)} 
            className="w-full h-8 cursor-pointer bg-transparent border-none" 
          />
        )}
      </div>

      {/* 4. ELEMENT CONTENT & TYPOGRAPHY */}
      {isText && (
        <div className="p-4 bg-[#1a1a1a] rounded border border-[#222] space-y-4">
          <h3 className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-2">
            <AlignLeft size={12}/> Typography
          </h3>
          <textarea 
            value={selectedElement.content || ""} 
            onChange={(e) => updateContent(selectedElement.id, e.target.value)} 
            className="w-full bg-[#111] border border-[#333] p-2 text-xs rounded min-h-[60px] outline-none" 
          />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[8px] text-gray-500 uppercase">Font Size</label>
              <input type="text" value={currentStyles.fontSize || ""} onChange={(e) => handleStyleChange("fontSize", e.target.value)} className="w-full bg-[#111] border border-[#333] p-1.5 text-xs rounded" placeholder="16px" />
            </div>
            <div className="space-y-1">
              <label className="text-[8px] text-gray-500 uppercase">Text Color</label>
              <input type="color" value={currentStyles.color || "#000000"} onChange={(e) => handleStyleChange("color", e.target.value)} className="w-full h-8 rounded bg-[#111] border border-[#333]" />
            </div>
          </div>
        </div>
      )}

      {/* 5. LAYERING & RADIUS */}
      {(selectedElement || selectedSection) && (
        <div className="p-4 bg-[#1a1a1a] rounded border border-[#222] space-y-4">
          <h3 className="text-[10px] font-bold text-yellow-400 uppercase tracking-widest flex items-center gap-2">
            <Layers size={12}/> Layering & Spacing
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[8px] text-gray-500 uppercase">Z-Index</label>
              <input type="number" value={currentStyles.zIndex || ""} onChange={(e) => handleStyleChange("zIndex", e.target.value)} className="w-full bg-[#111] border border-[#333] p-1.5 text-xs rounded" placeholder="Auto" />
            </div>
            <div className="space-y-1">
              <label className="text-[8px] text-gray-500 uppercase">Corner Radius</label>
              <input type="text" value={currentStyles.borderRadius || ""} onChange={(e) => handleStyleChange("borderRadius", e.target.value)} className="w-full bg-[#111] border border-[#333] p-1.5 text-xs rounded" placeholder="0px" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}