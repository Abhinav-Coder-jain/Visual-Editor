// "use client";
// import { useEditorStore } from "../app/store/useEditorStore";
// import Sidebar from "../components/editor/Sidebar";
// import Canvas from "../components/editor/Canvas";
// import PropertyPanel from '../components/editor/PropertyPanel';
// import EditorHeader from "../components/editor/EditorHeader";

// export default function EditorPage() {
//   const { isPreviewMode } = useEditorStore();

//   return (
//     <div className="flex h-screen w-full bg-[#0a0a0a] text-white overflow-hidden font-sans">
//       {!isPreviewMode && <Sidebar />}

//       <main className="flex-1 flex flex-col bg-[#111] overflow-hidden">
//         <EditorHeader />
//         <Canvas />
//       </main>

//       {!isPreviewMode && (
//         <aside className="w-72 border-l border-[#222] bg-[#161616] hidden xl:block overflow-y-auto">
//           <PropertyPanel />
//         </aside>
//       )}
//     </div>
//   );
// }


"use client";
import { useEditorStore } from "../app/store/useEditorStore";
import Sidebar from "../components/editor/Sidebar";
import Canvas from "../components/editor/Canvas";
import PropertyPanel from '../components/editor/PropertyPanel';
import EditorHeader from "../components/editor/EditorHeader";

export default function EditorPage() {
  const { isPreviewMode } = useEditorStore();

  return (
    <div className="flex h-screen w-full bg-[#0a0a0a] text-white overflow-hidden font-sans">
      {!isPreviewMode && <Sidebar />}

      <main className="flex-1 flex flex-col bg-[#111] overflow-hidden">
        <EditorHeader />
        <Canvas />
      </main>

      {!isPreviewMode && (
        <aside className="w-72 border-l border-[#222] bg-[#161616] hidden xl:block overflow-y-auto">
          <PropertyPanel />
        </aside>
      )}
    </div>
  );
}