"use client";
import { useEditorStore } from "../app/store/useEditorStore";
import Sidebar from "../components/editor/Sidebar";
import Canvas from "../components/editor/Canvas";
import PropertyPanel from '../components/editor/PropertyPanel';
import { Monitor, Tablet, Smartphone, Eye, EyeOff } from "lucide-react";

export default function EditorPage() {
  const { currentViewport, setViewport, isPreviewMode, togglePreviewMode } = useEditorStore();

  return (
    <div className="flex h-screen w-full bg-[#0a0a0a] text-white overflow-hidden font-sans">
      {!isPreviewMode && <Sidebar />}

      <main className="flex-1 flex flex-col bg-[#111] overflow-hidden">
        <div className="h-14 w-full border-b border-[#222] flex items-center justify-between px-6 bg-[#161616] z-50">
          <div className="text-[10px] font-bold tracking-widest text-gray-500 uppercase">
            {isPreviewMode ? "Responsive Preview" : "The Lab Editor v2"}
          </div>

          {/* Viewport Controls: Visible in Preview now for testing */}
          <div className="flex bg-[#222] p-1 rounded-lg border border-[#333]">
            <button onClick={() => setViewport("desktop")} className={`p-2 rounded ${currentViewport === "desktop" ? "bg-blue-600 text-white" : "text-gray-400"}`}><Monitor size={14} /></button>
            <button onClick={() => setViewport("tablet")} className={`p-2 rounded ${currentViewport === "tablet" ? "bg-emerald-600 text-white" : "text-gray-400"}`}><Tablet size={14} /></button>
            <button onClick={() => setViewport("mobile")} className={`p-2 rounded ${currentViewport === "mobile" ? "bg-orange-600 text-white" : "text-gray-400"}`}><Smartphone size={14} /></button>
          </div>

          <button 
            onClick={togglePreviewMode}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-bold transition-all ${
              isPreviewMode ? "bg-orange-500 hover:bg-orange-600" : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {isPreviewMode ? <><EyeOff size={14} /> Exit Preview</> : <><Eye size={14} /> Preview</>}
          </button>
        </div>

        <Canvas />
      </main>

      {!isPreviewMode && (
        <aside className="w-72 border-l border-[#222] bg-[#161616] p-6 hidden xl:block overflow-y-auto">
          <PropertyPanel />
        </aside>
      )}
    </div>
  );
}