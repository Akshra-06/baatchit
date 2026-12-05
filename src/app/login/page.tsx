"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, ArrowRight, AlertCircle, Sparkles } from "lucide-react";
import { authService } from "@/services/authService";

type FormMode = "login" | "signup" | "forgot";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<FormMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [forgotSent, setForgotSent] = useState(false);

  useEffect(() => {
    let active = true;
    if (typeof window !== "undefined") {
      const m = new URLSearchParams(window.location.search).get("mode");
      if (m === "signup" || m === "login" || m === "forgot") {
        queueMicrotask(() => {
          if (active) setMode(m);
        });
      }
    }

    authService.refreshSession().then((existingUser) => {
      if (active && existingUser) {
        router.replace("/app");
      }
    });

    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (mode === "forgot") {
      setLoading(true);
      try {
        await authService.resetPassword(email);
        setForgotSent(true);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Could not send reset link.");
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    try {
      if (mode === "login") {
        await authService.signIn(email, password);
        router.push("/app");
      } else {
        await authService.signUp(email, password, displayName.trim());
        router.push("/onboarding");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setLoading(true);
    try {
      await authService.signInDemo();
      router.push("/app");
    } catch {
      setError("Could not start demo session.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F0E8] flex">
      {/* Left decorative panel — hidden on mobile */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-[#1A1A1A] p-12 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 80%, #C47D68 0%, transparent 50%), radial-gradient(circle at 80% 20%, #8B9E82 0%, transparent 50%)",
          }}
        />
        <Link href="/" className="relative z-10 flex items-center gap-3">
          <div className="w-9 h-9 bg-[#C47D68] rounded-xl flex items-center justify-center">
            <span className="text-white font-bold">B</span>
          </div>
          <span className="text-white font-display font-bold text-xl">Baatchit</span>
        </Link>

        <div className="relative z-10">
          <blockquote className="font-serif text-3xl text-white/90 leading-relaxed mb-6">
            &ldquo;Every stranger is a story you haven&apos;t heard yet.&rdquo;
          </blockquote>
          <div className="space-y-3">
            {[
              { lang: "हिन्दी", text: "नए नज़रिए। असली बातें।" },
              { lang: "தமிழ்", text: "புதிய கண்ணோட்டங்கள். உண்மையான உரையாடல்கள்." },
              { lang: "বাংলা", text: "নতুন দৃষ্টিভঙ্গি। সত্যিকারের কথোপকথন।" },
            ].map(({ lang, text }) => (
              <div key={lang} className="flex items-center gap-3">
                <span className="text-[#C47D68] text-xs font-medium w-16">{lang}</span>
                <span className="text-white/50 text-sm">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-white/30 text-xs">
          Real conversations. New perspectives. India.
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <Link href="/" className="lg:hidden flex items-center gap-2 mb-10">
            <div className="w-8 h-8 bg-[#C47D68] rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">B</span>
            </div>
            <span className="font-display font-bold text-[#1A1A1A] text-lg">Baatchit</span>
          </Link>

          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              {/* Header */}
              <div className="mb-8">
                <h1 className="font-display text-2xl sm:text-[1.7rem] font-bold text-[#1A1A1A] leading-tight mb-2">
                  {mode === "login" && "Welcome back"}
                  {mode === "signup" && "Good conversations start somewhere."}
                  {mode === "forgot" && "Forgot password?"}
                </h1>
                <p className="text-sm text-[#6B6B6B] font-serif leading-relaxed">
                  {mode === "login" && "Sign in to continue your conversations."}
                  {mode === "signup" && "Meet someone new. Share a thought. Discover a different perspective."}
                  {mode === "forgot" && "Enter your email and we'll send you a reset link."}
                </p>
              </div>

              {forgotSent ? (
                <div className="bg-[#8B9E82]/10 border border-[#8B9E82]/30 rounded-xl p-5 text-center">
                  <p className="text-sm text-[#1A1A1A] font-medium mb-1">Check your inbox</p>
                  <p className="text-xs text-[#6B6B6B]">
                    If an account exists for {email}, you&apos;ll receive a reset link.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("login");
                      setForgotSent(false);
                    }}
                    className="mt-4 text-sm text-[#C47D68] font-medium cursor-pointer"
                  >
                    Back to sign in
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {mode === "signup" && (
                    <div>
                      <label className="block text-xs font-medium text-[#6B6B6B] mb-1.5">
                        Name
                      </label>
                      <input
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="What should we call you?"
                        required
                        className="w-full bg-[#FDFCFA] border border-[#E8E4DC] rounded-xl px-4 py-3 text-sm text-[#1A1A1A] placeholder:text-[#B5AEA4] focus:outline-none focus:border-[#C47D68] focus:ring-1 focus:ring-[#C47D68]/30 transition"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-[#6B6B6B] mb-1.5">
                      Email address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className="w-full bg-[#FDFCFA] border border-[#E8E4DC] rounded-xl px-4 py-3 text-sm text-[#1A1A1A] placeholder:text-[#B5AEA4] focus:outline-none focus:border-[#C47D68] focus:ring-1 focus:ring-[#C47D68]/30 transition"
                    />
                  </div>

                  {mode !== "forgot" && (
                    <div>
                      <label className="block text-xs font-medium text-[#6B6B6B] mb-1.5">
                        Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPw ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          required
                          minLength={6}
                          className="w-full bg-[#FDFCFA] border border-[#E8E4DC] rounded-xl px-4 py-3 pr-10 text-sm text-[#1A1A1A] placeholder:text-[#B5AEA4] focus:outline-none focus:border-[#C47D68] focus:ring-1 focus:ring-[#C47D68]/30 transition"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPw(!showPw)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#B5AEA4] hover:text-[#6B6B6B] transition cursor-pointer"
                          aria-label={showPw ? "Hide password" : "Show password"}
                        >
                          {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                  )}

                  {mode === "login" && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setMode("forgot")}
                        className="text-xs text-[#C47D68] hover:text-[#B06B55] transition cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}

                  {error && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3"
                    >
                      <AlertCircle size={15} className="text-red-500 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-red-600">{error}</p>
                    </motion.div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#1A1A1A] text-[#F5F0E8] py-3.5 rounded-full text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#2D2D2D] transition-colors disabled:opacity-50 cursor-pointer shadow-sm"
                  >
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>
                          {mode === "login"
                            ? "Sign in"
                            : mode === "signup"
                            ? "Let's talk"
                            : "Send reset link"}
                        </span>
                        <ArrowRight size={16} className="text-[#C47D68]" />
                      </>
                    )}
                  </button>

                  {mode !== "forgot" && (
                    <>
                      <div className="flex items-center gap-3 my-2">
                        <div className="flex-1 h-px bg-[#E8E4DC]" />
                        <span className="text-xs text-[#B5AEA4]">or</span>
                        <div className="flex-1 h-px bg-[#E8E4DC]" />
                      </div>

                      {/* Demo login */}
                      <button
                        type="button"
                        onClick={handleDemo}
                        disabled={loading}
                        className="w-full border border-[#E8E4DC] bg-[#FDFCFA] text-[#6B6B6B] py-3 rounded-full text-sm font-medium hover:border-[#C47D68] hover:text-[#C47D68] transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Sparkles size={14} className="text-[#C47D68]" />
                        <span>Try demo mode</span>
                      </button>
                    </>
                  )}
                </form>
              )}

              {/* Mode switch */}
              <p className="text-center text-xs text-[#6B6B6B] mt-6">
                {mode === "login" ? (
                  <>
                    New here?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setMode("signup");
                        setError("");
                      }}
                      className="text-[#C47D68] font-medium hover:text-[#B06B55] cursor-pointer"
                    >
                      Join Baatchit
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setMode("login");
                        setError("");
                      }}
                      className="text-[#C47D68] font-medium hover:text-[#B06B55] cursor-pointer"
                    >
                      Sign in
                    </button>
                  </>
                )}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
