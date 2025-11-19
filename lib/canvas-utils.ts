/**
 * Utility functions for canvas operations
 */

export interface TextBox {
  id: string;
  content: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
  borderColor: string;
  borderWidth: number;
}

/**
 * Draws text with custom color fill and customizable stroke (border)
 * Supports multi-line text (split by newlines)
 */
export function drawTextWithBorder(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fontSize: number,
  color: string = "white",
  borderColor: string = "black",
  borderWidth: number = 4
): void {
  ctx.save();
  
  // Set font
  ctx.font = `bold ${fontSize}px Arial`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  
  // Split text by newlines
  const lines = text.split('\n');
  const lineHeight = fontSize * 1.2; // Line spacing
  const totalHeight = lines.length * lineHeight;
  const startY = y - (totalHeight - lineHeight) / 2;
  
  // Draw each line
  lines.forEach((line, index) => {
    const lineY = startY + (index * lineHeight);
    
    // Draw stroke (border) first
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = borderWidth;
    ctx.lineJoin = "round";
    ctx.miterLimit = 2;
    ctx.strokeText(line, x, lineY);
    
    // Draw colored fill on top
    ctx.fillStyle = color;
    ctx.fillText(line, x, lineY);
  });
  
  ctx.restore();
}

/**
 * Calculates if a point is within text bounds
 * Supports multi-line text (split by newlines)
 */
export function isPointInText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  textX: number,
  textY: number,
  fontSize: number
): boolean {
  ctx.save();
  ctx.font = `bold ${fontSize}px Arial`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  
  // Split text by newlines
  const lines = text.split('\n');
  const lineHeight = fontSize * 1.2;
  const totalHeight = lines.length * lineHeight;
  const startY = textY - (totalHeight - lineHeight) / 2;
  
  // Check each line
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineY = startY + (i * lineHeight);
    
    const metrics = ctx.measureText(line);
    const textWidth = metrics.width;
    const textHeight = fontSize;
    
    // Calculate bounding box for this line
    const left = textX - textWidth / 2;
    const right = textX + textWidth / 2;
    const top = lineY - textHeight / 2;
    const bottom = lineY + textHeight / 2;
    
    if (x >= left && x <= right && y >= top && y <= bottom) {
      ctx.restore();
      return true;
    }
  }
  
  ctx.restore();
  return false;
}

/**
 * Exports canvas to blob and triggers download
 */
export function downloadCanvas(canvas: HTMLCanvasElement, filename: string = "meme.png"): void {
  canvas.toBlob((blob) => {
    if (!blob) return;
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, "image/png");
}

