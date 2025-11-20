"use client";

import { useRef, useEffect, useCallback, useState } from "react";
import { TextBox, drawTextWithBorder, isPointInText } from "@/lib/canvas-utils";

// Throttle with requestAnimationFrame for smooth updates
function throttleRAF<T extends (...args: any[]) => any>(func: T): T {
  let rafId: number | null = null;
  let lastArgs: Parameters<T> | null = null;

  return ((...args: Parameters<T>) => {
    lastArgs = args;
    
    if (rafId === null) {
      rafId = requestAnimationFrame(() => {
        if (lastArgs) {
          func(...lastArgs);
        }
        rafId = null;
        lastArgs = null;
      });
    }
  }) as T;
}

interface MemeCanvasProps {
  imageUrl: string | null;
  textBoxes: TextBox[];
  activeTextBoxId: string | null;
  onTextBoxClick: (id: string | null) => void;
  onTextBoxDrag: (id: string, x: number, y: number, offsetX: number, offsetY: number) => void;
  onTextBoxResize?: (id: string, fontSize: number) => void;
  canvasRef?: React.RefObject<HTMLCanvasElement | null>;
}

export function MemeCanvas({
  imageUrl,
  textBoxes,
  activeTextBoxId,
  onTextBoxClick,
  onTextBoxDrag,
  onTextBoxResize,
  canvasRef: externalCanvasRef,
}: MemeCanvasProps) {
  const internalCanvasRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = externalCanvasRef || internalCanvasRef;
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeHandle, setResizeHandle] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [imageLoaded, setImageLoaded] = useState(false);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [initialFontSize, setInitialFontSize] = useState(0);
  const [initialMousePos, setInitialMousePos] = useState({ x: 0, y: 0 });
  const [previewFontSize, setPreviewFontSize] = useState<number | null>(null);
  const lastResizeFontSize = useRef<number>(0);
  
  // Create throttled resize callback with RAF for smooth updates
  const throttledResize = useRef(
    throttleRAF((id: string, fontSize: number) => {
      if (onTextBoxResize && lastResizeFontSize.current !== fontSize) {
        lastResizeFontSize.current = fontSize;
        onTextBoxResize(id, fontSize);
      }
    })
  ).current;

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
      // Draw text even if it's empty or just whitespace (for new text boxes)
      const content = textBox.content.trim() || "Your text here";
      drawTextWithBorder(
        ctx,
        content,
        textBox.x,
        textBox.y,
        textBox.fontSize,
        textBox.color,
        textBox.borderColor,
        textBox.borderWidth
      );

      // Draw selection box and resize handles for active text box
      if (textBox.id === activeTextBoxId) {
        const lines = content.split('\n');
        const lineHeight = textBox.fontSize * 1.2;
        
        // Set font for measuring
        ctx.font = `bold ${textBox.fontSize}px Arial`;
        
        // Calculate text bounds
        let maxWidth = 0;
        lines.forEach(line => {
          const metrics = ctx.measureText(line);
          maxWidth = Math.max(maxWidth, metrics.width);
        });
        
        const totalHeight = lines.length * lineHeight;
        const padding = 20;
        
        const boxLeft = textBox.x - maxWidth / 2 - padding;
        const boxTop = textBox.y - totalHeight / 2 - padding;
        const boxWidth = maxWidth + padding * 2;
        const boxHeight = totalHeight + padding * 2;
        
        // Draw selection box
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(boxLeft, boxTop, boxWidth, boxHeight);
        ctx.setLineDash([]);
        
        // Draw resize handles (circles at corners)
        const handleRadius = 8;
        const handles = [
          { x: boxLeft, y: boxTop, cursor: 'nw-resize', name: 'nw' },
          { x: boxLeft + boxWidth, y: boxTop, cursor: 'ne-resize', name: 'ne' },
          { x: boxLeft, y: boxTop + boxHeight, cursor: 'sw-resize', name: 'sw' },
          { x: boxLeft + boxWidth, y: boxTop + boxHeight, cursor: 'se-resize', name: 'se' },
        ];
        
        handles.forEach(handle => {
          ctx.fillStyle = '#f97316';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(handle.x, handle.y, handleRadius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
      }
    });
  }, [textBoxes, activeTextBoxId]);

  // Redraw canvas when image or text boxes change
  useEffect(() => {
    if (imageLoaded && imageRef.current) {
      drawCanvas();
    }
  }, [drawCanvas, imageLoaded]);

  const getTextBounds = (textBox: TextBox, ctx: CanvasRenderingContext2D) => {
    const content = textBox.content.trim() || "Your text here";
    const lines = content.split('\n');
    const lineHeight = textBox.fontSize * 1.2;
    
    ctx.font = `bold ${textBox.fontSize}px Arial`;
    let maxWidth = 0;
    lines.forEach(line => {
      const metrics = ctx.measureText(line);
      maxWidth = Math.max(maxWidth, metrics.width);
    });
    
    const totalHeight = lines.length * lineHeight;
    const padding = 20;
    
    return {
      left: textBox.x - maxWidth / 2 - padding,
      top: textBox.y - totalHeight / 2 - padding,
      width: maxWidth + padding * 2,
      height: totalHeight + padding * 2,
    };
  };

  const getResizeHandle = (x: number, y: number, bounds: ReturnType<typeof getTextBounds>) => {
    const handleRadius = 8;
    const hitRadius = 20; // Larger hit area for easier clicking
    const handles = [
      { x: bounds.left, y: bounds.top, name: 'nw' },
      { x: bounds.left + bounds.width, y: bounds.top, name: 'ne' },
      { x: bounds.left, y: bounds.top + bounds.height, name: 'sw' },
      { x: bounds.left + bounds.width, y: bounds.top + bounds.height, name: 'se' },
    ];
    
    for (const handle of handles) {
      const distance = Math.sqrt(Math.pow(x - handle.x, 2) + Math.pow(y - handle.y, 2));
      if (distance <= hitRadius) {
        return handle.name;
      }
    }
    return null;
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

    // Check if clicking on resize handle of active text box
    if (activeTextBoxId) {
      const activeTextBox = textBoxes.find(tb => tb.id === activeTextBoxId);
      if (activeTextBox) {
        const bounds = getTextBounds(activeTextBox, ctx);
        const handle = getResizeHandle(canvasX, canvasY, bounds);
        
        if (handle) {
          e.preventDefault();
          e.stopPropagation();
          setIsResizing(true);
          setResizeHandle(handle);
          setInitialFontSize(activeTextBox.fontSize);
          setInitialMousePos({ x: canvasX, y: canvasY });
          lastResizeFontSize.current = activeTextBox.fontSize;
          return;
        }
      }
    }

    // Check if clicking on a text box
    for (let i = textBoxes.length - 1; i >= 0; i--) {
      const textBox = textBoxes[i];
      const content = textBox.content.trim() || "Your text here";
      if (
        isPointInText(
          ctx,
          content,
          canvasX,
          canvasY,
          textBox.x,
          textBox.y,
          textBox.fontSize
        )
      ) {
        onTextBoxClick(textBox.id);
        setIsDragging(true);
        setDragOffset({
          x: canvasX - textBox.x,
          y: canvasY - textBox.y,
        });
        return;
      }
    }

    // Clicked on empty space - deselect
    onTextBoxClick(null);
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const canvasX = x * scaleX;
    const canvasY = y * scaleY;

    // Handle resizing
    if (isResizing && activeTextBoxId && resizeHandle) {
      const activeTextBox = textBoxes.find(tb => tb.id === activeTextBoxId);
      if (activeTextBox) {
        const deltaX = canvasX - initialMousePos.x;
        const deltaY = canvasY - initialMousePos.y;
        
        // Calculate the average delta for diagonal resizing
        const avgDelta = (Math.abs(deltaX) + Math.abs(deltaY)) / 2;
        const direction = (deltaX + deltaY) > 0 ? 1 : -1;
        
        // Scale font size based on drag distance
        const fontSizeChange = direction * avgDelta * 0.15;
        const newFontSize = Math.max(20, Math.min(150, Math.round(initialFontSize + fontSizeChange)));
        
        // Show preview immediately for visual feedback
        setPreviewFontSize(newFontSize);
        
        // Use throttled resize to prevent jitter
        throttledResize(activeTextBoxId, newFontSize);
      }
      return;
    }

    // Handle dragging
    if (isDragging && activeTextBoxId) {
      onTextBoxDrag(
        activeTextBoxId,
        canvasX - dragOffset.x,
        canvasY - dragOffset.y,
        dragOffset.x,
        dragOffset.y
      );
      return;
    }

    // Update cursor based on hover state (only when not dragging or resizing)
    if (!isDragging && !isResizing) {
      const ctx = canvas.getContext("2d");
      if (ctx && activeTextBoxId) {
        const activeTextBox = textBoxes.find(tb => tb.id === activeTextBoxId);
        if (activeTextBox) {
          const bounds = getTextBounds(activeTextBox, ctx);
          const handle = getResizeHandle(canvasX, canvasY, bounds);
          
          if (handle) {
            const cursors: Record<string, string> = {
              'nw': 'nw-resize',
              'ne': 'ne-resize',
              'sw': 'sw-resize',
              'se': 'se-resize',
            };
            canvas.style.cursor = cursors[handle] || 'default';
            return;
          }
        }
      }
      
      canvas.style.cursor = 'move';
    }
  };

  const handleCanvasMouseUp = () => {
    setIsDragging(false);
    setIsResizing(false);
    setResizeHandle(null);
    setPreviewFontSize(null);
  };

  if (!imageUrl || !imageLoaded) {
    return (
      <div className="flex items-center justify-center h-full bg-slate-50 rounded-lg">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-200 animate-pulse"></div>
          <p className="text-sm text-slate-600">Loading image...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center h-full bg-black p-8 relative">
      <canvas
        ref={canvasRef}
        className="max-w-full max-h-full cursor-move"
        style={{ 
          maxHeight: "calc(100vh - 120px)",
          maxWidth: "100%",
          display: "block"
        }}
        onMouseDown={handleCanvasMouseDown}
        onMouseMove={handleCanvasMouseMove}
        onMouseUp={handleCanvasMouseUp}
        onMouseLeave={handleCanvasMouseUp}
      />
      
      {/* Font Size Preview Indicator */}
      {isResizing && previewFontSize !== null && (
        <div className="absolute top-4 right-4 bg-slate-900/90 text-white px-4 py-2 rounded-xl shadow-lg backdrop-blur-sm">
          <div className="text-xs text-slate-300 mb-0.5">Font Size</div>
          <div className="text-2xl font-bold">{previewFontSize}px</div>
        </div>
      )}
    </div>
  );
}

