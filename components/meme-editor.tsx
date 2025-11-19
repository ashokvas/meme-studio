"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { TextBox, drawTextWithBorder, isPointInText, downloadCanvas } from "@/lib/canvas-utils";

interface MemeEditorProps {
  imageUrl: string | null;
}

export function MemeEditor({ imageUrl }: MemeEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [textBoxes, setTextBoxes] = useState<TextBox[]>([]);
  const [activeTextBoxId, setActiveTextBoxId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [imageLoaded, setImageLoaded] = useState(false);
  const imageRef = useRef<HTMLImageElement | null>(null);

  // Load image when imageUrl changes
  useEffect(() => {
    if (!imageUrl) {
      setImageLoaded(false);
      return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imageRef.current = img;
      setImageLoaded(true);
      // Reset text boxes when new image loads
      setTextBoxes([]);
      setActiveTextBoxId(null);
    };
    img.onerror = () => {
      console.error("Failed to load image");
      setImageLoaded(false);
    };
    img.src = imageUrl;
  }, [imageUrl]);

  // Draw canvas whenever image or text boxes change
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imageRef.current) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size to match image
    canvas.width = imageRef.current.width;
    canvas.height = imageRef.current.height;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw image
    ctx.drawImage(imageRef.current, 0, 0);

    // Draw all text boxes
    textBoxes.forEach((textBox) => {
      if (textBox.content.trim()) {
        drawTextWithBorder(
          ctx,
          textBox.content,
          textBox.x,
          textBox.y,
          textBox.fontSize,
          textBox.color,
          textBox.borderColor,
          textBox.borderWidth
        );
      }
    });
  }, [textBoxes]);

  // Redraw canvas when image or text boxes change
  useEffect(() => {
    if (imageLoaded && imageRef.current) {
      drawCanvas();
    }
  }, [drawCanvas, imageLoaded]);

  const addTextBox = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const newTextBox: TextBox = {
      id: Date.now().toString(),
      content: "Your text here",
      x: canvas.width / 2,
      y: canvas.height / 2,
      fontSize: 40,
      color: "#ffffff",
      borderColor: "#000000",
      borderWidth: 4,
    };

    setTextBoxes([...textBoxes, newTextBox]);
    setActiveTextBoxId(newTextBox.id);
  };

  const removeTextBox = (id: string) => {
    setTextBoxes(textBoxes.filter((tb) => tb.id !== id));
    if (activeTextBoxId === id) {
      setActiveTextBoxId(null);
    }
  };

  const updateTextBox = (id: string, updates: Partial<TextBox>) => {
    setTextBoxes(
      textBoxes.map((tb) => (tb.id === id ? { ...tb, ...updates } : tb))
    );
  };

  const getActiveTextBox = () => {
    return textBoxes.find((tb) => tb.id === activeTextBoxId) || null;
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Scale coordinates to canvas size
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const canvasX = x * scaleX;
    const canvasY = y * scaleY;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Check if clicking on a text box
    for (let i = textBoxes.length - 1; i >= 0; i--) {
      const textBox = textBoxes[i];
      if (
        textBox.content.trim() &&
        isPointInText(
          ctx,
          textBox.content,
          canvasX,
          canvasY,
          textBox.x,
          textBox.y,
          textBox.fontSize
        )
      ) {
        setActiveTextBoxId(textBox.id);
        setIsDragging(true);
        setDragOffset({
          x: canvasX - textBox.x,
          y: canvasY - textBox.y,
        });
        return;
      }
    }

    // Clicked on empty space
    setActiveTextBoxId(null);
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging || !activeTextBoxId) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const canvasX = x * scaleX;
    const canvasY = y * scaleY;

    updateTextBox(activeTextBoxId, {
      x: canvasX - dragOffset.x,
      y: canvasY - dragOffset.y,
    });
  };

  const handleCanvasMouseUp = () => {
    setIsDragging(false);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      downloadCanvas(canvas, "meme.png");
    }
  };

  const activeTextBox = getActiveTextBox();

  if (!imageUrl) {
    return null;
  }

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
          <div className="flex justify-center bg-slate-100 rounded-xl p-6 border border-slate-200">
            <canvas
              ref={canvasRef}
              className="max-w-full h-auto rounded-lg cursor-move shadow-xl"
              onMouseDown={handleCanvasMouseDown}
              onMouseMove={handleCanvasMouseMove}
              onMouseUp={handleCanvasMouseUp}
              onMouseLeave={handleCanvasMouseUp}
            />
          </div>
        </div>
      </div>

      <div className="lg:col-span-1">
        <div className="bg-white rounded-2xl p-6 space-y-6 sticky top-24 shadow-lg border border-slate-200">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <svg className="w-6 h-6 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8l-4 4z" />
              </svg>
              Text Boxes
            </h3>
            <button
              onClick={addTextBox}
              className="px-4 py-2 bg-gradient-to-r from-orange-500 to-rose-500 text-white rounded-lg hover:from-orange-600 hover:to-rose-600 transition-all duration-200 font-semibold shadow-md hover:shadow-lg flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Text
            </button>
          </div>

          {textBoxes.length === 0 && (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-orange-100 to-rose-100 flex items-center justify-center">
                <svg className="w-8 h-8 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8l-4 4z" />
                </svg>
              </div>
              <p className="text-sm text-slate-600 font-medium">No text boxes yet</p>
              <p className="text-xs text-slate-500 mt-1">Click "Add Text" to get started</p>
            </div>
          )}

          <div className="space-y-4 max-h-[calc(100vh-300px)] overflow-y-auto pr-2 custom-scrollbar">
            {textBoxes.map((textBox) => (
              <div
                key={textBox.id}
                className={`p-4 border-2 rounded-xl transition-all duration-200 ${
                  activeTextBoxId === textBox.id
                    ? "border-orange-400 bg-gradient-to-br from-orange-50 to-rose-50 shadow-md"
                    : "border-slate-200 bg-slate-50 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${activeTextBoxId === textBox.id ? 'bg-orange-500' : 'bg-slate-400'}`}></div>
                    <span className="text-sm font-semibold text-slate-700">
                      Text {textBox.id.slice(-4)}
                    </span>
                  </div>
                  <button
                    onClick={() => removeTextBox(textBox.id)}
                    className="text-red-500 hover:text-red-700 transition-colors p-1 hover:bg-red-50 rounded"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Text Content
                      <span className="text-xs text-slate-500 font-normal ml-2">(Press Enter for new line)</span>
                    </label>
                    <textarea
                      value={textBox.content}
                      onChange={(e) =>
                        updateTextBox(textBox.id, { content: e.target.value })
                      }
                      onClick={() => setActiveTextBoxId(textBox.id)}
                      placeholder="Enter your text...
Press Enter for a new line"
                      rows={3}
                      className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all bg-white resize-y min-h-[80px] font-sans"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-semibold text-slate-700">Font Size</label>
                      <span className="text-xs font-bold text-orange-600 bg-orange-100 px-2 py-0.5 rounded">
                        {textBox.fontSize}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min="20"
                      max="100"
                      value={textBox.fontSize}
                      onChange={(e) =>
                        updateTextBox(textBox.id, {
                          fontSize: parseInt(e.target.value),
                        })
                      }
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">Text Color</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={textBox.color}
                          onChange={(e) =>
                            updateTextBox(textBox.id, { color: e.target.value })
                          }
                          className="h-10 w-full rounded-lg cursor-pointer border-2 border-slate-300 hover:border-orange-400 transition-colors"
                        />
                      </div>
                      <p className="text-xs text-slate-500 mt-1 font-mono">{textBox.color.toUpperCase()}</p>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">Border Color</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={textBox.borderColor}
                          onChange={(e) =>
                            updateTextBox(textBox.id, { borderColor: e.target.value })
                          }
                          className="h-10 w-full rounded-lg cursor-pointer border-2 border-slate-300 hover:border-orange-400 transition-colors"
                        />
                      </div>
                      <p className="text-xs text-slate-500 mt-1 font-mono">{textBox.borderColor.toUpperCase()}</p>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-semibold text-slate-700">Border Width</label>
                      <span className="text-xs font-bold text-orange-600 bg-orange-100 px-2 py-0.5 rounded">
                        {textBox.borderWidth}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="20"
                      value={textBox.borderWidth}
                      onChange={(e) =>
                        updateTextBox(textBox.id, {
                          borderWidth: parseInt(e.target.value),
                        })
                      }
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {activeTextBox && (
            <div className="bg-gradient-to-r from-orange-100 to-rose-100 border border-orange-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="text-sm font-semibold text-orange-900 mb-1">
                    Active: Text {activeTextBox.id.slice(-4)}
                  </p>
                  <p className="text-xs text-orange-700">
                    Click and drag on the canvas to reposition
                  </p>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={handleDownload}
            className="w-full px-6 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl hover:from-emerald-600 hover:to-teal-700 transition-all duration-200 font-bold shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download Meme
          </button>
        </div>
      </div>
    </div>
  );
}

