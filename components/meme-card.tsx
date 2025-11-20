"use client";

import { useState } from "react";
import { db, id } from "@/lib/instant";

const { useAuth } = db;

interface Meme {
  id: string;
  user_id: string;
  image_url: string;
  source_image_url?: string | null;
  text_boxes: string;
  upvote_count: number;
  created_at: number;
}

interface MemeCardProps {
  meme: Meme;
  hasUserUpvoted: boolean;
  onEdit?: (id: string) => void;
  onView?: (meme: Meme) => void;
}

export function MemeCard({ meme, hasUserUpvoted: initialHasUserUpvoted, onEdit, onView }: MemeCardProps) {
  const { user } = useAuth();
  const [isUpvoting, setIsUpvoting] = useState(false);
  const [hasUserUpvoted, setHasUserUpvoted] = useState(initialHasUserUpvoted);
  const [upvoteCount, setUpvoteCount] = useState(meme.upvote_count);
  const [isDeleting, setIsDeleting] = useState(false);
  const isOwner = user?.id === meme.user_id;
  const canEdit = isOwner && !!meme.source_image_url;

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) {
      return `${diffInSeconds}s ago`;
    } else if (diffInSeconds < 3600) {
      return `${Math.floor(diffInSeconds / 60)}m ago`;
    } else if (diffInSeconds < 86400) {
      return `${Math.floor(diffInSeconds / 3600)}h ago`;
    } else {
      return `${Math.floor(diffInSeconds / 86400)}d ago`;
    }
  };

  const handleUpvote = async () => {
    if (!user) {
      alert("Please sign in to upvote memes");
      return;
    }

    if (isUpvoting) return;

    setIsUpvoting(true);
    try {
      // Check if user already upvoted
      const existingUpvote = await db.queryOnce({
        upvotes: {
          $: {
            where: {
              meme_id: meme.id,
              user_id: user.id,
            },
          },
        },
      });

      const userUpvote = existingUpvote.data?.upvotes?.[0];

      if (userUpvote) {
        // Remove upvote
        const upvoteId = userUpvote.id;
        const tx = db.tx;
        await db.transact(tx.upvotes[upvoteId].delete());
        await db.transact(tx.memes[meme.id].update({
          upvote_count: upvoteCount - 1,
        }));
        setHasUserUpvoted(false);
        setUpvoteCount(upvoteCount - 1);
      } else {
        // Add upvote
        const upvoteId = id();
        const tx = db.tx;
        await db.transact(tx.upvotes[upvoteId].update({
          meme_id: meme.id,
          user_id: user.id,
          created_at: Date.now(),
        }));
        await db.transact(tx.memes[meme.id].update({
          upvote_count: upvoteCount + 1,
        }));
        setHasUserUpvoted(true);
        setUpvoteCount(upvoteCount + 1);
      }
    } catch (error) {
      console.error("Error upvoting:", error);
      alert("Failed to upvote. Please try again.");
      // Revert optimistic update
      setHasUserUpvoted(initialHasUserUpvoted);
      setUpvoteCount(meme.upvote_count);
    } finally {
      setIsUpvoting(false);
    }
  };

  const handleEdit = () => {
    if (!canEdit) {
      alert("You can only edit your own memes");
      return;
    }
    onEdit?.(meme.id);
  };

  const handleDelete = async () => {
    if (!isOwner) {
      alert("You can only delete your own memes");
      return;
    }

    const confirmed = window.confirm("Are you sure you want to delete this meme? This cannot be undone.");
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      const upvotesResponse = await db.queryOnce({
        upvotes: {
          $: {
            where: {
              meme_id: meme.id,
            },
          },
        },
      });

      const votes = upvotesResponse.data?.upvotes || [];
      const tx = db.tx;
      for (const vote of votes) {
        await db.transact(tx.upvotes[vote.id].delete());
      }

      await db.transact(tx.memes[meme.id].delete());
      alert("Meme deleted successfully");
    } catch (error) {
      console.error("Failed to delete meme", error);
      alert("Failed to delete meme. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="bg-slate-900 rounded-lg border border-slate-700 overflow-hidden hover:border-slate-600 transition-colors">
      <button
        type="button"
        onClick={() => onView?.(meme)}
        className="aspect-square bg-slate-800 relative overflow-hidden w-full"
      >
        <img
          src={meme.image_url}
          alt="Meme"
          className="w-full h-full object-contain"
          loading="lazy"
        />
      </button>
      
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={handleUpvote}
              disabled={isUpvoting || !user}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all ${
                hasUserUpvoted
                  ? "bg-orange-500 text-white hover:bg-orange-600"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <svg
                className={`w-5 h-5 ${hasUserUpvoted ? "fill-current" : ""}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"
                />
              </svg>
              <span className="font-semibold text-sm">{upvoteCount}</span>
            </button>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className="text-xs text-slate-400">{formatDate(meme.created_at)}</span>
            {isOwner && (
              <div className="flex gap-2">
                <button
                  onClick={handleEdit}
                  disabled={!canEdit}
                  className="px-3 py-1 text-xs font-semibold rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Edit
                </button>
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="px-3 py-1 text-xs font-semibold rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isDeleting ? "Deleting..." : "Delete"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

