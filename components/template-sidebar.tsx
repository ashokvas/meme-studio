"use client";

import { useEffect, useState } from "react";
import { ImageUpload } from "@/components/image-upload";

interface TemplateSidebarProps {
  onTemplateSelect: (imageUrl: string) => void;
  onImageUpload: (file: File) => void;
}

interface AssetImage {
  name: string;
  url: string;
}

export function TemplateSidebar({ onTemplateSelect, onImageUpload }: TemplateSidebarProps) {
  const [assetsImages, setAssetsImages] = useState<AssetImage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<"templates" | "upload">("templates");

  useEffect(() => {
    const fetchAssets = async () => {
      try {
        const response = await fetch('/api/assets');
        const data = await response.json();
        setAssetsImages(data.images || []);
      } catch (error) {
        console.error('Error fetching assets:', error);
        setAssetsImages([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAssets();
  }, []);

  const getImageName = (name: string) => {
    return name
      .replace(/\.[^/.]+$/, '')
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  return (
    <div className="h-full flex flex-col bg-slate-900" style={{ height: '100%', maxHeight: '100%' }}>
      {/* Header */}
      <div className="flex-shrink-0 p-3 border-b border-slate-700">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Meme Templates</h2>
        {/* Tabs */}
        <div className="flex gap-1">
          <button
            onClick={() => setActiveTab("templates")}
            className={`flex-1 px-2 py-1 text-xs font-semibold rounded transition-colors ${
              activeTab === "templates"
                ? "bg-orange-500 text-white"
                : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            Gallery
          </button>
          <button
            onClick={() => setActiveTab("upload")}
            className={`flex-1 px-2 py-1 text-xs font-semibold rounded transition-colors ${
              activeTab === "upload"
                ? "bg-orange-500 text-white"
                : "text-slate-400 hover:bg-slate-800"
            }`}
          >
            Upload
          </button>
        </div>
      </div>

      {/* Content */}
      <div 
        className="flex-1 overflow-y-auto overflow-x-hidden p-2" 
        style={{ 
          WebkitOverflowScrolling: 'touch',
          minHeight: 0,
          maxHeight: '100%',
          overflowY: 'auto'
        }}
      >
        {activeTab === "templates" ? (
          <div className="grid grid-cols-2 gap-2">
            {isLoading ? (
              <>
                {[...Array(8)].map((_, i) => (
                  <div
                    key={i}
                    className="aspect-square rounded-md bg-slate-800 animate-pulse border border-slate-700"
                  />
                ))}
              </>
            ) : assetsImages.length > 0 ? (
              <>
                {assetsImages.map((image) => {
                  const hasFailed = failedImages.has(image.url);
                  return (
                    <button
                      key={image.url}
                      onClick={() => onTemplateSelect(image.url)}
                      className="aspect-square rounded-md overflow-hidden border-2 border-slate-700 hover:border-orange-500 transition-all duration-200 group"
                    >
                      {hasFailed ? (
                        <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-700 flex flex-col items-center justify-center">
                          <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      ) : (
                        <img
                          src={image.url}
                          alt={getImageName(image.name)}
                          className="w-full h-full object-cover group-hover:opacity-80 transition-opacity duration-200"
                          onError={() => {
                            setFailedImages((prev) => new Set(prev).add(image.url));
                          }}
                        />
                      )}
                    </button>
                  );
                })}
              </>
            ) : (
              <div className="text-center py-8">
                <svg className="w-12 h-12 text-slate-600 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="text-sm text-slate-400 font-medium">No templates</p>
              </div>
            )}
          </div>
        ) : (
          <div>
            <ImageUpload onImageSelect={onImageUpload} />
          </div>
        )}
      </div>
    </div>
  );
}

