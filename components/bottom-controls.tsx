"use client";

import { TextBox } from "@/lib/canvas-utils";

interface BottomControlsProps {
  textBoxes: TextBox[];
  activeTextBoxId: string | null;
  onAddText: () => void;
  onUpdateTextBox: (id: string, updates: Partial<TextBox>) => void;
  onRemoveTextBox: (id: string) => void;
  onDownload: () => void;
  onPostMeme?: () => void;
  isPosting?: boolean;
  isEditing?: boolean;
  isLoadingEdit?: boolean;
  onCancelEdit?: () => void;
  onSetActiveTextBox: (id: string | null) => void;
}

export function BottomControls({
  textBoxes,
  activeTextBoxId,
  onAddText,
  onUpdateTextBox,
  onRemoveTextBox,
  onDownload,
  onPostMeme,
  isPosting = false,
  isEditing = false,
  isLoadingEdit = false,
  onCancelEdit,
  onSetActiveTextBox,
}: BottomControlsProps) {
  const activeTextBox = textBoxes.find((tb) => tb.id === activeTextBoxId) || null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-700 z-50 max-h-[25vh] overflow-y-auto">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        {/* Primary Actions - Always Visible */}
        <button
          onClick={onAddText}
          className="px-3 py-2 bg-gradient-to-r from-orange-500 to-rose-500 text-white rounded-lg hover:from-orange-600 hover:to-rose-600 transition-all font-semibold text-sm flex items-center gap-1"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Text
        </button>

        <button
          onClick={onDownload}
          className="px-3 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-lg hover:from-emerald-600 hover:to-teal-700 transition-all font-semibold text-sm flex items-center gap-1"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Download
        </button>

        {onPostMeme && (
          <button
            onClick={onPostMeme}
            disabled={isPosting}
            className="px-3 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-all font-semibold text-sm flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPosting ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                {isEditing ? "Saving..." : "Posting..."}
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                {isEditing ? "Update Meme" : "Post Meme"}
              </>
            )}
          </button>
        )}

        {isEditing && onCancelEdit && (
          <button
            onClick={onCancelEdit}
            disabled={isPosting}
            className="px-3 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-all font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel Edit
          </button>
        )}

        {isLoadingEdit && (
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Loading meme...
          </div>
        )}

        {/* Text Box Selector */}
        {textBoxes.length > 0 && (
          <>
            <div className="h-8 w-px bg-slate-700"></div>
            <div className="flex items-center gap-2">
              {textBoxes.map((tb, index) => (
                <button
                  key={tb.id}
                  onClick={() => onSetActiveTextBox(tb.id)}
                  className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                    activeTextBoxId === tb.id
                      ? "bg-orange-500 text-white"
                      : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                  }`}
                  title={tb.content || "Empty text box"}
                >
                  T{index + 1}
                </button>
              ))}
            </div>
          </>
        )}

        {/* Text Controls - Show only when active */}
        {activeTextBox && (
          <>
            <div className="h-8 w-px bg-slate-700"></div>
            
            {/* Text Input */}
            <div className="flex flex-col gap-1 w-48">
              <label className="text-[10px] uppercase tracking-wide text-slate-400 font-semibold">
                Text Content
              </label>
              <input
                type="text"
                value={activeTextBox.content}
                onChange={(e) => onUpdateTextBox(activeTextBox.id, { content: e.target.value })}
                placeholder="Enter text..."
                className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            {/* Size */}
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-400 font-semibold">Size</label>
              <span className="text-xs font-bold text-orange-500 w-6">{activeTextBox.fontSize}</span>
              <input
                type="range"
                min="20"
                max="100"
                value={activeTextBox.fontSize}
                onChange={(e) => onUpdateTextBox(activeTextBox.id, { fontSize: parseInt(e.target.value) })}
                className="w-20 h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
              />
            </div>

            {/* Border */}
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-400 font-semibold">Border</label>
              <span className="text-xs font-bold text-orange-500 w-6">{activeTextBox.borderWidth}</span>
              <input
                type="range"
                min="0"
                max="20"
                value={activeTextBox.borderWidth}
                onChange={(e) => onUpdateTextBox(activeTextBox.id, { borderWidth: parseInt(e.target.value) })}
                className="w-20 h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
              />
            </div>

            {/* Colors */}
            <div className="flex items-center gap-2">
              <div className="flex flex-col items-center gap-1">
                <label className="text-[10px] uppercase tracking-wide text-slate-400 font-semibold">
                  Fill
                </label>
                <input
                  type="color"
                  value={activeTextBox.color}
                  onChange={(e) => onUpdateTextBox(activeTextBox.id, { color: e.target.value })}
                  className="w-8 h-8 rounded cursor-pointer border-2 border-slate-700"
                  title="Text color"
                />
              </div>
              <div className="flex flex-col items-center gap-1">
                <label className="text-[10px] uppercase tracking-wide text-slate-400 font-semibold">
                  Outline
                </label>
                <input
                  type="color"
                  value={activeTextBox.borderColor}
                  onChange={(e) => onUpdateTextBox(activeTextBox.id, { borderColor: e.target.value })}
                  className="w-8 h-8 rounded cursor-pointer border-2 border-slate-700"
                  title="Border color"
                />
              </div>
            </div>

            {/* Delete */}
            <button
              onClick={() => onRemoveTextBox(activeTextBox.id)}
              className="px-2 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all text-sm"
              title="Delete text box"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </>
        )}
      </div>
    </div>
  );
}

