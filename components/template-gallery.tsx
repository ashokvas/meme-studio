"use client";

import { useEffect, useState } from "react";

interface TemplateGalleryProps {
  onTemplateSelect: (imageUrl: string) => void;
}

interface AssetImage {
  name: string;
  url: string;
}

export function TemplateGallery({ onTemplateSelect }: TemplateGalleryProps) {
  const [assetsImages, setAssetsImages] = useState<AssetImage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchAssets = async () => {
      try {
        const response = await fetch('/api/assets');
        const data = await response.json();
        console.log('Assets API response:', data);
        setAssetsImages(data.images || []);
        if (data.error) {
          console.warn('Assets API warning:', data.error);
          setErrorMessage(data.error);
        } else {
          setErrorMessage(null);
        }
        if (data.count === 0 && !data.error) {
          setErrorMessage('No images found in assets folder. Add images to /public/assets/');
        }
      } catch (error) {
        console.error('Error fetching assets:', error);
        setAssetsImages([]);
        setErrorMessage('Failed to load templates. Please check the browser console for details.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAssets();
  }, []);

  const getImageName = (name: string) => {
    // Remove file extension and format name
    return name
      .replace(/\.[^/.]+$/, '')
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/20">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-slate-900">Template Gallery</h3>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="aspect-square rounded-xl bg-slate-100 animate-pulse border-2 border-slate-200"
            />
          ))}
        </div>
      ) : assetsImages.length > 0 ? (
        <div className="grid grid-cols-2 gap-3">
          {assetsImages.map((image) => {
            const hasFailed = failedImages.has(image.url);
            return (
              <button
                key={image.url}
                onClick={() => onTemplateSelect(image.url)}
                className="relative aspect-square rounded-xl overflow-hidden border-2 border-slate-200 hover:border-amber-400 transition-all duration-300 group hover:shadow-lg"
              >
                {hasFailed ? (
                  <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex flex-col items-center justify-center">
                    <svg className="w-8 h-8 text-slate-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-xs font-semibold text-slate-600">{getImageName(image.name)}</span>
                  </div>
                ) : (
                  <>
                    <img
                      src={image.url}
                      alt={getImageName(image.name)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={() => {
                        setFailedImages((prev) => new Set(prev).add(image.url));
                      }}
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
                  </>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="relative aspect-square rounded-xl overflow-hidden border-2 border-slate-200 bg-gradient-to-br from-slate-100 to-slate-200 flex flex-col items-center justify-center"
            >
              <svg className="w-8 h-8 text-slate-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-xs font-semibold text-slate-600">Template {i + 1}</span>
            </div>
          ))}
        </div>
      )}

      <div className={`rounded-xl p-4 border ${
        errorMessage 
          ? 'bg-red-50 border-red-200' 
          : assetsImages.length > 0 
            ? 'bg-emerald-50 border-emerald-200' 
            : 'bg-amber-50 border-amber-200'
      }`}>
        <p className={`text-xs flex items-center gap-2 font-medium ${
          errorMessage 
            ? 'text-red-800' 
            : assetsImages.length > 0 
              ? 'text-emerald-800' 
              : 'text-amber-800'
        }`}>
          <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {errorMessage 
            ? errorMessage
            : assetsImages.length > 0
              ? `Found ${assetsImages.length} template${assetsImages.length !== 1 ? 's' : ''} in /public/assets/`
              : 'Add your template images to /public/assets/ folder'}
        </p>
      </div>
    </div>
  );
}

