"use client";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import "./globals.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Debug log to ensure the provider initializes once
  console.log("🛠️ [DnD]: Initializing Drag-and-Drop Infrastructure...");
  
  return (
    <html lang="en">
      <body>
        <DndProvider backend={HTML5Backend}>
          {children}
        </DndProvider>
      </body>
    </html>
  );
}