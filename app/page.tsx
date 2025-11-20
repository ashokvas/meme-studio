"use client";

import { Suspense, useState, useRef, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { TemplateSidebar } from "@/components/template-sidebar";
import { MemeCanvas } from "@/components/meme-canvas";
import { BottomControls } from "@/components/bottom-controls";
import { TextBox, downloadCanvas } from "@/lib/canvas-utils";
import { db, id } from "@/lib/instant";

const { useAuth } = db;

function HomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const memeIdParam = searchParams.get("memeId");
  const { user } = useAuth();
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [sourceImageUrl, setSourceImageUrl] = useState<string | null>(null);
  const [originalUploadFile, setOriginalUploadFile] = useState<File | null>(null);
  const [textBoxes, setTextBoxes] = useState<TextBox[]>([]);
  const [activeTextBoxId, setActiveTextBoxId] = useState<string | null>(null);
  const [isPosting, setIsPosting] = useState(false);
  const [editingMeme, setEditingMeme] = useState<{ id: string; user_id: string; source_image_url: string | null } | null>(null);
  const [isLoadingEdit, setIsLoadingEdit] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const clearEditorState = useCallback(
    (shouldReplaceRoute: boolean = true) => {
      setEditingMeme(null);
      setIsLoadingEdit(false);
      setImageUrl(null);
      setSourceImageUrl(null);
      setOriginalUploadFile(null);
      setTextBoxes([]);
      setActiveTextBoxId(null);
      if (shouldReplaceRoute) {
        router.replace("/", { scroll: false });
      }
    },
    [router]
  );

  const loadMemeForEditing = useCallback(
    async (memeId: string) => {
      try {
        setIsLoadingEdit(true);
        const result = await db.queryOnce({
          memes: {
            $: {
              where: {
                id: memeId,
              },
            },
          },
        });

        const memeRecord = result.data?.memes?.[0];
        if (!memeRecord) {
          alert("Meme not found or already deleted.");
          clearEditorState();
          return;
        }

        if (!user || user.id !== memeRecord.user_id) {
          alert("You can only edit memes that you created.");
          clearEditorState();
          return;
        }

        if (!memeRecord.source_image_url) {
          alert("This meme can't be edited because the original background image is unavailable.");
          clearEditorState(false);
          router.replace("/", { scroll: false });
          return;
        }

        setEditingMeme({ id: memeRecord.id, user_id: memeRecord.user_id, source_image_url: memeRecord.source_image_url });
        setSourceImageUrl(memeRecord.source_image_url);
        setOriginalUploadFile(null);
        setImageUrl(memeRecord.source_image_url);
        try {
          const parsedTextBoxes = JSON.parse(memeRecord.text_boxes || "[]") as TextBox[];
          setTextBoxes(parsedTextBoxes);
        } catch (error) {
          console.error("Failed to parse text boxes", error);
          setTextBoxes([]);
        }
        setActiveTextBoxId(null);
      } catch (error) {
        console.error("Failed to load meme for editing", error);
        alert("Could not load this meme for editing. Please try again.");
        clearEditorState();
      } finally {
        setIsLoadingEdit(false);
      }
    },
    [clearEditorState, user]
  );

  useEffect(() => {
    if (memeIdParam) {
      if (editingMeme?.id !== memeIdParam) {
        loadMemeForEditing(memeIdParam);
      }
    } else if (editingMeme) {
      clearEditorState();
    }
  }, [memeIdParam, loadMemeForEditing, editingMeme, clearEditorState]);


  const handleImageUpload = (file: File) => {
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setSourceImageUrl(null);
    setOriginalUploadFile(file);
    setTextBoxes([]);
    setActiveTextBoxId(null);
    setEditingMeme((prev) => (prev ? { ...prev, source_image_url: null } : prev));
  };

  const handleTemplateSelect = (templateUrl: string) => {
    setImageUrl(templateUrl);
    setSourceImageUrl(templateUrl);
    setOriginalUploadFile(null);
    setTextBoxes([]);
    setActiveTextBoxId(null);
    setEditingMeme((prev) => (prev ? { ...prev, source_image_url: templateUrl } : prev));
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

  const resetEditingState = () => {
    clearEditorState(false);
  };

  const uploadImageAsset = async (image: Blob | File, directory?: string) => {
    const formData = new FormData();
    if (image instanceof File) {
      formData.append("image", image, image.name);
    } else {
      formData.append("image", image, "meme.png");
    }
    if (directory) {
      formData.append("directory", directory);
    }

    const response = await fetch("/api/memes/upload", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || "Failed to upload image");
    }

    return response.json() as Promise<{ imageUrl: string }>;
  };

  const handlePostMeme = async () => {
    if (!user) {
      alert("Please sign in to post memes");
      return;
    }

    if (!canvasRef.current || !imageUrl) {
      alert("Please create a meme first");
      return;
    }

    setIsPosting(true);
    try {
      // Convert canvas to blob
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvasRef.current?.toBlob((blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error("Failed to convert canvas to blob"));
          }
        }, "image/png");
      });

      let backgroundImageUrl = sourceImageUrl || editingMeme?.source_image_url || null;

      if (!backgroundImageUrl && originalUploadFile) {
        const { imageUrl: uploadedOriginal } = await uploadImageAsset(originalUploadFile, "sources");
        backgroundImageUrl = uploadedOriginal;
      }

      if (!backgroundImageUrl) {
        alert("Please select a template or upload an image before posting.");
        return;
      }

      const { imageUrl: uploadedImageUrl } = await uploadImageAsset(blob);

      if (editingMeme) {
        if (editingMeme.user_id !== user.id) {
          alert("You can only edit your own memes");
          return;
        }

        await db.transact(
          db.tx.memes[editingMeme.id].update({
            image_url: uploadedImageUrl,
            source_image_url: backgroundImageUrl,
            text_boxes: JSON.stringify(textBoxes),
          })
        );
        alert("Meme updated successfully");
      } else {
        const memeId = id();
        await db.transact(
          db.tx.memes[memeId].update({
            user_id: user.id,
            image_url: uploadedImageUrl,
            source_image_url: backgroundImageUrl,
            text_boxes: JSON.stringify(textBoxes),
            upvote_count: 0,
            created_at: Date.now(),
          })
        );
        alert("Meme posted successfully");
      }

      resetEditingState();
      router.push("/feed");
    } catch (error) {
      console.error("Error posting meme:", error);
      alert(error instanceof Error ? error.message : "Failed to post meme. Please try again.");
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <main className="h-screen flex bg-black overflow-hidden pt-16">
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
          onPostMeme={handlePostMeme}
          isPosting={isPosting}
          isEditing={!!editingMeme}
          isLoadingEdit={isLoadingEdit}
          onCancelEdit={() => clearEditorState()}
          onSetActiveTextBox={setActiveTextBoxId}
        />
      )}
    </main>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center bg-black text-white">Loading editor...</div>}>
      <HomeContent />
    </Suspense>
  );
}
