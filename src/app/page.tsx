"use client";
import { useEditorStore } from "../app/store/useEditorStore";
import Sidebar from "../components/editor/Sidebar";
import Canvas from "../components/editor/Canvas";
import PropertyPanel from '../components/editor/PropertyPanel';
import EditorHeader from "../components/editor/EditorHeader"; // ✅ Added missing import

export default function EditorPage() {
  const { isPreviewMode } = useEditorStore();

  return (
    <div className="flex h-screen w-full bg-[#0a0a0a] text-white overflow-hidden font-sans">
      {/* Sidebar logic preserved */}
      {!isPreviewMode && <Sidebar />}

      <main className="flex-1 flex flex-col bg-[#111] overflow-hidden">
        {/* ✅ Now using the full Intelligence Header */}
        <EditorHeader />

        <Canvas />
      </main>

      {/* Property Panel logic preserved */}
      {!isPreviewMode && (
        <aside className="w-72 border-l border-[#222] bg-[#161616] hidden xl:block overflow-y-auto">
          <PropertyPanel />
        </aside>
      )}
    </div>
  );
}