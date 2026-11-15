"use client";

import React, { useState } from "react";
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
  const [confirmPassword, setConfirmPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [forgotSent, setForgotSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (mode === "signup" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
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
        const user = await authService.signIn(email, password);
        if (!user.profile?.isOnboarded) {
          router.push("/onboarding");
        } else {
          router.push("/app");
        }
      } else {
        const user = await authService.signUp(email, password, displayName);
        if (!user.profile?.isOnboarded) {
          router.push("/onboarding");
        } else {
          router.push("/app");
        }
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
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: "radial-gradient(circle at 20% 80%, #C47D68 0%, transparent 50%), radial-gradient(circle at 80% 20%, #8B9E82 0%, transparent 50%)"
        }} />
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
                <h1 className="font-display text-2xl font-bold text-[#1A1A1A] mb-1">
                  {mode === "login" && "Welcome back"}
                  {mode === "signup" && "Create your account"}
                  {mode === "forgot" && "Forgot password?"}
                </h1>
                <p className="text-sm text-[#999]">
                  {mode === "login" && "Sign in to continue your conversations."}
                  {mode === "signup" && "Join thousands of people having real conversations."}
                  {mode === "forgot" && "We'll send you a reset link."}
                </p>
              </div>

              {forgotSent ? (
                <div className="bg-[#8B9E82]/10 border border-[#8B9E82]/30 rounded-xl p-5 text-center">
                  <p className="text-sm text-[#1A1A1A] font-medium mb-1">Check your inbox</p>
                  <p className="text-xs text-[#6B6B6B]">
                    If an account exists for {email}, you&apos;ll receive a reset link.
                    <br /><span className="text-[#C47D68]">(Demo — no email sent)</span>
                  </p>
                  <button onClick={() => { setMode("login"); setForgotSent(false); }} className="mt-4 text-sm text-[#C47D68] font-medium">
                    Back to sign in
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {mode === "signup" && (
                    <div>
                      <label className="block text-xs font-medium text-[#6B6B6B] mb-1.5">Your name</label>
                      <input
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="What should we call you?"
                        required
                        className="w-full bg-[#FDFCFA] border border-[#E8E4DC] rounded-xl px-4 py-3 text-sm text-[#1A1A1A] placeholder:text-[#D8D2C8] focus:outline-none focus:border-[#C47D68] focus:ring-1 focus:ring-[#C47D68]/30 transition"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-[#6B6B6B] mb-1.5">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className="w-full bg-[#FDFCFA] border border-[#E8E4DC] rounded-xl px-4 py-3 text-sm text-[#1A1A1A] placeholder:text-[#D8D2C8] focus:outline-none focus:border-[#C47D68] focus:ring-1 focus:ring-[#C47D68]/30 transition"
                    />
                  </div>

                  {mode !== "forgot" && (
                    <div>
                      <label className="block text-xs font-medium text-[#6B6B6B] mb-1.5">Password</label>
                      <div className="relative">
                        <input
                          type={showPw ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          required
                          className="w-full bg-[#FDFCFA] border border-[#E8E4DC] rounded-xl px-4 py-3 pr-10 text-sm text-[#1A1A1A] placeholder:text-[#D8D2C8] focus:outline-none focus:border-[#C47D68] focus:ring-1 focus:ring-[#C47D68]/30 transition"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPw(!showPw)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#D8D2C8] hover:text-[#6B6B6B] transition"
                        >
                          {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                  )}

                  {mode === "signup" && (
                    <div>
                      <label className="block text-xs font-medium text-[#6B6B6B] mb-1.5">Confirm password</label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        className="w-full bg-[#FDFCFA] border border-[#E8E4DC] rounded-xl px-4 py-3 text-sm text-[#1A1A1A] placeholder:text-[#D8D2C8] focus:outline-none focus:border-[#C47D68] focus:ring-1 focus:ring-[#C47D68]/30 transition"
                      />
                    </div>
                  )}

                  {mode === "login" && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setMode("forgot")}
                        className="text-xs text-[#C47D68] hover:text-[#B06B55] transition"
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
                    className="w-full bg-[#1A1A1A] text-white py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#2D2D2D] transition-colors disabled:opacity-50"
                  >
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        {mode === "login" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>

                  {mode !== "forgot" && (
                    <>
                      <div className="flex items-center gap-3 my-2">
                        <div className="flex-1 h-px bg-[#E8E4DC]" />
                        <span className="text-xs text-[#D8D2C8]">or</span>
                        <div className="flex-1 h-px bg-[#E8E4DC]" />
                      </div>

                      {/* Demo login */}
                      <button
                        type="button"
                        onClick={handleDemo}
                        disabled={loading}
                        className="w-full border border-[#E8E4DC] bg-[#FDFCFA] text-[#6B6B6B] py-3 rounded-xl text-sm font-medium hover:border-[#C47D68] hover:text-[#C47D68] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        <Sparkles size={14} className="text-[#C47D68]" />
                        <span>Continue as demo user</span>
                      </button>
                    </>
                  )}
                </form>
              )}

              {/* Mode switch */}
              <p className="text-center text-xs text-[#999] mt-6">
                {mode === "login" ? (
                  <>
                    New here?{" "}
                    <button onClick={() => { setMode("signup"); setError(""); }} className="text-[#C47D68] font-medium hover:text-[#B06B55]">
                      Create account
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <button onClick={() => { setMode("login"); setError(""); }} className="text-[#C47D68] font-medium hover:text-[#B06B55]">
                      Sign in
                    </button>
                  </>
                )}
              </p>

              {mode === "signup" && (
                <p className="text-center text-[10px] text-[#D8D2C8] mt-3">
                  By continuing you agree to our{" "}
                  <span className="underline cursor-pointer">Terms of Service</span> and{" "}
                  <span className="underline cursor-pointer">Privacy Policy</span>.
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
