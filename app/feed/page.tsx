"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { db } from "@/lib/instant";
import { MemeCard } from "@/components/meme-card";
import { MemeModal } from "@/components/meme-modal";

const { useQuery, useAuth } = db;

export default function FeedPage() {
  const router = useRouter();
  const { data, isLoading } = useQuery({
    memes: {},
    upvotes: {},
  });
  const [selectedMeme, setSelectedMeme] = useState<{
    id: string;
    image_url: string;
    source_image_url?: string | null;
  } | null>(null);

  // Sort memes by created_at descending (client-side)
  const memes = ((data?.memes || []) as Array<{
    id: string;
    user_id: string;
    image_url: string;
    text_boxes: string;
    upvote_count: number;
    created_at: number;
  }>).sort((a, b) => b.created_at - a.created_at);
  const upvotes = (data?.upvotes || []) as Array<{ meme_id: string; user_id: string; id: string }>;
  const { user } = useAuth();

  // Create a map of current user's upvotes for quick lookup
  const userUpvotesMap = useMemo(() => {
    if (!user) return new Map<string, boolean>();
    const map = new Map<string, boolean>();
    upvotes.forEach((upvote) => {
      if (upvote.user_id === user.id) {
        map.set(upvote.meme_id, true);
      }
    });
    return map;
  }, [upvotes, user]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black pt-16">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="bg-slate-900 rounded-lg border border-slate-700 animate-pulse"
              >
                <div className="aspect-square bg-slate-800 rounded-t-lg"></div>
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-slate-800 rounded w-3/4"></div>
                  <div className="h-4 bg-slate-800 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pt-16">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-white mb-8">Meme Feed</h1>
        
        {memes.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">No memes yet</h2>
            <p className="text-slate-400 mb-6">Be the first to create and post a meme!</p>
            <a
              href="/"
              className="inline-block px-6 py-3 bg-gradient-to-r from-orange-500 to-rose-500 text-white rounded-lg hover:from-orange-600 hover:to-rose-600 transition-all font-semibold"
            >
              Create Meme
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {memes.map((meme) => (
              <MemeCard
                key={meme.id}
                meme={meme}
                hasUserUpvoted={userUpvotesMap.get(meme.id) || false}
                onEdit={(id) => router.push(`/?memeId=${id}`)}
                onView={(m) => setSelectedMeme(m)}
              />
            ))}
          </div>
        )}
      </div>

      {selectedMeme && (
        <MemeModal
          meme={selectedMeme}
          isOpen={true}
          onClose={() => setSelectedMeme(null)}
        />
      )}
    </div>
  );
}

