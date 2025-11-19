"use client";

import { useState, useRef, useEffect } from "react";
import { TemplateSidebar } from "@/components/template-sidebar";
import { MemeCanvas } from "@/components/meme-canvas";
import { BottomControls } from "@/components/bottom-controls";
import { TextBox, downloadCanvas } from "@/lib/canvas-utils";

export default function Home() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [textBoxes, setTextBoxes] = useState<TextBox[]>([]);
  const [activeTextBoxId, setActiveTextBoxId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);


  const handleImageUpload = (file: File) => {
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setTextBoxes([]);
    setActiveTextBoxId(null);
  };

  const handleTemplateSelect = (templateUrl: string) => {
    setImageUrl(templateUrl);
    setTextBoxes([]);
    setActiveTextBoxId(null);
  };

  const addTextBox = () => {
    if (!imageUrl) return;
    
    // Use a callback to ensure we get the latest canvas dimensions
    const createTextBox = () => {
      if (!canvasRef.current) {
        // Retry if canvas isn't ready yet
        setTimeout(createTextBox, 50);
        return;
      }
      
      const canvas = canvasRef.current;
      // Make sure canvas has valid dimensions
      if (canvas.width === 0 || canvas.height === 0) {
        setTimeout(createTextBox, 50);
        return;
      }
      
      const newTextBox: TextBox = {
        id: Date.now().toString(),
        content: "Your text here",
        x: canvas.width / 2,
        y: canvas.height / 2,
        fontSize: Math.min(40, canvas.width / 15), // Scale font size based on canvas
        color: "#ffffff",
        borderColor: "#000000",
        borderWidth: 4,
      };

      setTextBoxes((prev) => [...prev, newTextBox]);
      setActiveTextBoxId(newTextBox.id);
    };
    
    createTextBox();
  };

  const updateTextBox = (id: string, updates: Partial<TextBox>) => {
    setTextBoxes((prevTextBoxes) => 
      prevTextBoxes.map((tb) => (tb.id === id ? { ...tb, ...updates } : tb))
    );
  };

  const removeTextBox = (id: string) => {
    setTextBoxes((prevTextBoxes) => prevTextBoxes.filter((tb) => tb.id !== id));
    if (activeTextBoxId === id) {
      setActiveTextBoxId(null);
    }
  };

  const handleTextBoxDrag = (id: string, x: number, y: number, offsetX: number, offsetY: number) => {
    updateTextBox(id, { x, y });
  };

  const handleTextBoxResize = (id: string, fontSize: number) => {
    updateTextBox(id, { fontSize });
  };

  const handleDownload = () => {
    if (canvasRef.current) {
      downloadCanvas(canvasRef.current, "meme.png");
    }
  };

  return (
    <main className="h-screen flex bg-black overflow-hidden">
      {/* Left Sidebar */}
      <div className="w-48 flex-shrink-0 h-full overflow-hidden">
        <TemplateSidebar
          onTemplateSelect={handleTemplateSelect}
          onImageUpload={handleImageUpload}
        />
      </div>

      {/* Canvas Area */}
      <div className="flex-1 overflow-auto bg-black" style={{ paddingBottom: imageUrl ? '80px' : '0' }}>
        {imageUrl ? (
          <div className="h-full min-h-full">
            <MemeCanvas
              imageUrl={imageUrl}
              textBoxes={textBoxes}
              activeTextBoxId={activeTextBoxId}
              onTextBoxClick={setActiveTextBoxId}
              onTextBoxDrag={handleTextBoxDrag}
              onTextBoxResize={handleTextBoxResize}
              canvasRef={canvasRef}
            />
          </div>
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Select a Template</h2>
              <p className="text-sm text-slate-400">Choose a template from the sidebar to get started</p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      {imageUrl && (
        <BottomControls
          textBoxes={textBoxes}
          activeTextBoxId={activeTextBoxId}
          onAddText={addTextBox}
          onUpdateTextBox={updateTextBox}
          onRemoveTextBox={removeTextBox}
          onDownload={handleDownload}
          onSetActiveTextBox={setActiveTextBoxId}
        />
      )}
    </main>
  );
}
