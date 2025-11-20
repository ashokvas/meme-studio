"use client";

import { useState } from "react";
import { db } from "@/lib/instant";

const { useAuth } = db;

export function AuthButton() {
  const { user } = useAuth();
  const { signInWithMagicCode, sendMagicCode, signOut } = db.auth;
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [showCodeInput, setShowCodeInput] = useState(false);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    setIsSigningIn(true);
    try {
      await sendMagicCode({ email });
      setShowCodeInput(true);
    } catch (error) {
      console.error("Error sending magic link:", error);
      alert("Failed to send magic link. Please try again.");
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || code.length !== 6) return;
    
    setIsSigningIn(true);
    try {
      await signInWithMagicCode({ email, code });
      setShowCodeInput(false);
      setCode("");
      setEmail("");
    } catch (error) {
      console.error("Error verifying code:", error);
      alert("Invalid verification code. Please try again.");
    } finally {
      setIsSigningIn(false);
    }
  };

  if (user) {
    return (
      <div className="flex items-center gap-3">
        <span className="text-sm text-slate-300">{user.email}</span>
        <button
          onClick={() => signOut()}
          className="px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors text-sm font-medium"
        >
          Sign Out
        </button>
      </div>
    );
  }

  if (showCodeInput) {
    return (
      <form onSubmit={handleCodeSubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          placeholder="6-digit code"
          className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500 w-32"
          maxLength={6}
          autoFocus
        />
        <button
          type="submit"
          disabled={isSigningIn || code.length !== 6}
          className="px-4 py-2 bg-gradient-to-r from-orange-500 to-rose-500 text-white rounded-lg hover:from-orange-600 hover:to-rose-600 transition-all text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSigningIn ? "Verifying..." : "Verify"}
        </button>
        <button
          type="button"
          onClick={() => {
            setShowCodeInput(false);
            setCode("");
          }}
          className="px-3 py-2 text-slate-400 hover:text-white text-sm"
        >
          Cancel
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleEmailSubmit} className="flex items-center gap-2">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter email"
        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500 w-48"
        required
      />
      <button
        type="submit"
        disabled={isSigningIn || !email}
        className="px-4 py-2 bg-gradient-to-r from-orange-500 to-rose-500 text-white rounded-lg hover:from-orange-600 hover:to-rose-600 transition-all text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSigningIn ? "Sending..." : "Sign In"}
      </button>
    </form>
  );
}

