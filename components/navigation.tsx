"use client";

import Link from "next/link";
import { db } from "@/lib/instant";
import { AuthButton } from "./auth-button";

const { useAuth } = db;

export function Navigation() {
  const { user } = useAuth();

  return (
    <nav className="fixed top-0 left-0 right-0 bg-slate-900 border-b border-slate-700 px-4 py-3 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <span className="text-xl font-bold text-white">Meme Studio</span>
        </Link>

        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="text-slate-300 hover:text-white transition-colors font-medium"
          >
            Create Meme
          </Link>
          <Link
            href="/feed"
            className="text-slate-300 hover:text-white transition-colors font-medium"
          >
            Feed
          </Link>
          <AuthButton />
        </div>
      </div>
    </nav>
  );
}

