"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Edit3, Camera, MapPin, Languages, Sparkles } from "lucide-react";
import { authService } from "@/services/authService";
import { LANGUAGES } from "@/data/languages";
import { TOPICS } from "@/data/topics";
import TopicIcon from "@/components/TopicIcon";
import type { UserProfile, ConversationMood } from "@/types";

const CURATED_AVATARS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&q=80",
  "https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?w=400&q=80",
];

const MOODS: { value: ConversationMood; label: string }[] = [
  { value: "deep", label: "Deep & Reflective" },
  { value: "casual", label: "Casual & Warm" },
  { value: "debate", label: "Intellectual Debate" },
  { value: "fun", label: "Lighthearted & Fun" },
  { value: "surprise", label: "Serendipitous Surprise" },
];

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Partial<UserProfile>>({});
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  useEffect(() => {
    let active = true;
    authService.refreshSession().then((user) => {
      if (!active) return;
      const resolved = user?.profile || authService.getCurrentUser()?.profile;
      if (resolved) {
        setProfile(resolved);
        setDraft(resolved);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async () => {
    if (!draft) return;
    setSaveError("");
    try {
      const updated = await authService.updateProfile(draft);
      setProfile(updated);
      setEditing(false);
      setShowAvatarPicker(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : "Could not save profile changes.");
    }
  };

  const toggleArr = (arr: string[], val: string) =>
    arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-[#C47D68] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const activeAvatar = draft.avatarUrl || profile.avatarUrl;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#C47D68]">
            Your Identity
          </span>
          <h1 className="font-display text-3xl font-bold text-[#18252D] tracking-tight mt-1">
            Personal Profile
          </h1>
          <p className="text-sm text-[#6B6B6B] font-serif mt-1">
            How strangers across India discover and connect with you.
          </p>
        </div>

        {editing ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setDraft(profile);
                setShowAvatarPicker(false);
              }}
              className="px-4 py-2 rounded-xl border border-[#E6E2DA] bg-white text-xs font-semibold text-[#6B6B6B] hover:text-[#18252D] transition-colors"
            >
              Cancel
            </button>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleSave}
              className="px-5 py-2 rounded-xl bg-[#C47D68] text-white text-xs font-bold hover:bg-[#b56e5a] transition-colors flex items-center gap-1.5 shadow"
            >
              {saved ? <Check size={14} /> : null} Save Changes
            </motion.button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#E6E2DA] hover:border-[#18252D]/40 text-xs font-bold text-[#18252D] shadow-xs transition-all cursor-pointer"
          >
            <Edit3 size={14} /> Edit Profile
          </button>
        )}
      </div>

      {/* Large Editorial Profile Hero Card */}
      <div className="bg-white border border-[#E6E2DA] rounded-3xl overflow-hidden shadow-sm">
        {/* Editorial banner gradient */}
        <div className="h-32 sm:h-40 bg-gradient-to-r from-[#C47D68]/25 via-[#E6E2DA] to-[#8B9E82]/25 relative" />

        <div className="px-6 sm:px-8 pb-8 -mt-16 sm:-mt-20">
          <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-4 mb-6">
            {/* Large Profile Portrait */}
            <div className="relative">
              <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl bg-white border-4 border-white shadow-xl overflow-hidden">
                {activeAvatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={activeAvatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-[#18252D] flex items-center justify-center font-display text-4xl font-bold text-[#C47D68]">
                    {profile.displayName?.[0]?.toUpperCase()}
                  </div>
                )}
              </div>

              {editing && (
                <button
                  type="button"
                  onClick={() => setShowAvatarPicker(!showAvatarPicker)}
                  className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-[#C47D68] text-white flex items-center justify-center shadow-lg border-2 border-white hover:bg-[#b56e5a] transition-transform hover:scale-105 cursor-pointer"
                  title="Choose portrait"
                >
                  <Camera size={16} />
                </button>
              )}
            </div>

            {/* Region / Status pill */}
            <div className="flex items-center gap-2 text-xs font-medium text-[#6B6B6B] bg-[#F7F5F0] px-3.5 py-1.5 rounded-full border border-[#E6E2DA]">
              <MapPin size={13} className="text-[#C47D68]" />
              <span>{profile.state || profile.region || "India"}</span>
              <span>·</span>
              <span className="text-[#8B9E82] font-semibold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#8B9E82] animate-pulse" /> Active Member
              </span>
            </div>
          </div>

          {/* Avatar Gallery Selector (when editing) */}
          <AnimatePresence>
            {editing && showAvatarPicker && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6 p-4 rounded-2xl bg-[#F7F5F0] border border-[#E6E2DA] overflow-hidden"
              >
                <p className="text-xs font-bold text-[#18252D] uppercase tracking-wider mb-3">
                  Choose a Portrait Representation
                </p>
                <div className="flex flex-wrap gap-3">
                  {CURATED_AVATARS.map((url, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setDraft({ ...draft, avatarUrl: url })}
                      className={`relative w-14 h-14 rounded-2xl overflow-hidden border-2 transition-transform hover:scale-105 ${
                        activeAvatar === url ? "border-[#C47D68] ring-2 ring-[#C47D68]/30" : "border-transparent"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt="" className="w-full h-full object-cover" />
                      {activeAvatar === url && (
                        <div className="absolute inset-0 bg-[#C47D68]/30 flex items-center justify-center text-white">
                          <Check size={16} strokeWidth={3} />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#18252D]">
            {profile.displayName}
          </h2>
          {profile.bio && (
            <p className="text-sm sm:text-base text-[#6B6B6B] mt-2 font-serif leading-relaxed max-w-xl">
              &ldquo;{profile.bio}&rdquo;
            </p>
          )}
        </div>
      </div>

      {/* Profile Details & Form Controls */}
      {saveError && (
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-600">
          {saveError}
        </div>
      )}

      <div className="space-y-6">
        {/* Display Name & Location */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E6E2DA] rounded-3xl p-6 sm:p-7 shadow-xs">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#18252D] mb-3">
              Display Name
            </label>
            {editing ? (
              <input
                value={draft.displayName ?? ""}
                onChange={(e) => setDraft({ ...draft, displayName: e.target.value })}
                className="w-full bg-[#F7F5F0] border border-[#E6E2DA] rounded-xl px-4 py-3 text-sm text-[#18252D] focus:outline-none focus:border-[#C47D68] focus:ring-2 focus:ring-[#C47D68]/15 transition"
              />
            ) : (
              <p className="text-base text-[#18252D] font-medium">{profile.displayName}</p>
            )}
          </div>

          <div className="bg-white border border-[#E6E2DA] rounded-3xl p-6 sm:p-7 shadow-xs">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#18252D] mb-3">
              City or State <span className="text-[#999] font-normal">(optional)</span>
            </label>
            {editing ? (
              <input
                value={draft.state ?? ""}
                onChange={(e) => setDraft({ ...draft, state: e.target.value })}
                placeholder="e.g. Maharashtra, Karnataka"
                className="w-full bg-[#F7F5F0] border border-[#E6E2DA] rounded-xl px-4 py-3 text-sm text-[#18252D] focus:outline-none focus:border-[#C47D68] focus:ring-2 focus:ring-[#C47D68]/15 transition"
              />
            ) : (
              <p className="text-base text-[#18252D] font-medium">
                {profile.state || profile.region || <span className="text-sm text-[#999] italic font-serif">Not set</span>}
              </p>
            )}
          </div>
        </div>

        {/* Bio */}
        <div className="bg-white border border-[#E6E2DA] rounded-3xl p-6 sm:p-7 shadow-xs">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#18252D] mb-3">
            Your Conversational Bio
          </label>
          {editing ? (
            <textarea
              value={draft.bio ?? ""}
              onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
              rows={3}
              placeholder="What questions or topics fascinate you? What's your story?"
              className="w-full bg-[#F7F5F0] border border-[#E6E2DA] rounded-xl px-4 py-3 text-sm text-[#18252D] resize-none focus:outline-none focus:border-[#C47D68] focus:ring-2 focus:ring-[#C47D68]/15 transition"
            />
          ) : (
            <p className="text-sm text-[#6B6B6B] font-serif leading-relaxed">
              {profile.bio || <span className="text-[#999] italic">No bio added yet</span>}
            </p>
          )}
        </div>

        {/* Languages Spoken */}
        <div className="bg-white border border-[#E6E2DA] rounded-3xl p-6 sm:p-7 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <Languages size={16} className="text-[#C47D68]" />
            <label className="block text-xs font-bold uppercase tracking-wider text-[#18252D]">
              Languages I Speak
            </label>
          </div>

          {editing ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {LANGUAGES.map((lang) => {
                const sel = (draft.languagesSpoken ?? []).includes(lang.code);
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        languagesSpoken: toggleArr(draft.languagesSpoken ?? [], lang.code),
                      })
                    }
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-medium transition-all ${
                      sel
                        ? "bg-[#C47D68] border-[#C47D68] text-white shadow-xs"
                        : "bg-[#F7F5F0] border-[#E6E2DA] text-[#6B6B6B] hover:border-[#C47D68]/40"
                    }`}
                  >
                    <span className={lang.fontClass}>{lang.nativeName}</span>
                    <span className={`text-[10px] ${sel ? "text-white/75" : "text-[#999]"}`}>
                      ({lang.name})
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 pt-1">
              {profile.languagesSpoken.length === 0 ? (
                <span className="text-xs text-[#999]">No languages selected</span>
              ) : (
                profile.languagesSpoken.map((code) => {
                  const lang = LANGUAGES.find((l) => l.code === code);
                  return lang ? (
                    <span
                      key={code}
                      className="bg-[#F7F5F0] text-[#18252D] border border-[#E6E2DA] text-xs font-semibold px-3.5 py-1.5 rounded-full"
                    >
                      {lang.nativeName} ({lang.name})
                    </span>
                  ) : null;
                })
              )}
            </div>
          )}
        </div>

        {/* Topics / Interests */}
        <div className="bg-white border border-[#E6E2DA] rounded-3xl p-6 sm:p-7 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={16} className="text-[#8B9E82]" />
            <label className="block text-xs font-bold uppercase tracking-wider text-[#18252D]">
              Topics I Enjoy Exploring
            </label>
          </div>

          {editing ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
              {TOPICS.map((topic) => {
                const sel = (draft.interests ?? []).includes(topic.id);
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        interests: toggleArr(draft.interests ?? [], topic.id),
                      })
                    }
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs text-left font-medium transition-all ${
                      sel
                        ? "bg-[#18252D] border-[#18252D] text-white shadow-xs"
                        : "bg-[#F7F5F0] border-[#E6E2DA] text-[#6B6B6B] hover:border-[#18252D]/30"
                    }`}
                  >
                    <TopicIcon topicId={topic.id} size={15} />
                    <span className="truncate">{topic.title.split(" ")[0]}</span>
                    {sel && <Check size={12} className="ml-auto text-[#C47D68]" />}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 pt-1">
              {profile.interests.length === 0 ? (
                <span className="text-xs text-[#999]">No topics chosen</span>
              ) : (
                profile.interests.map((id) => {
                  const topic = TOPICS.find((t) => t.id === id);
                  return topic ? (
                    <span
                      key={id}
                      className="bg-[#C47D68]/10 text-[#C47D68] border border-[#C47D68]/20 text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-2"
                    >
                      <TopicIcon topicId={topic.id} size={13} className="text-[#C47D68]" />
                      <span>{topic.title}</span>
                    </span>
                  ) : null;
                })
              )}
            </div>
          )}
        </div>

        {/* Conversation Mood & Primary Language */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E6E2DA] rounded-3xl p-6 shadow-xs">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#18252D] mb-3">
              Conversation Mood
            </label>
            <div className="flex flex-wrap gap-2">
              {MOODS.map(({ value, label }) => {
                const sel = (editing ? draft.conversationMood : profile.conversationMood) === value;
                return (
                  <button
                    key={value}
                    type="button"
                    disabled={!editing}
                    onClick={() => setDraft({ ...draft, conversationMood: value })}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all ${
                      sel
                        ? "bg-[#C47D68] border-[#C47D68] text-white shadow-xs"
                        : "bg-[#F7F5F0] border-[#E6E2DA] text-[#6B6B6B]"
                    } ${editing ? "cursor-pointer hover:border-[#C47D68]/40" : "cursor-default"}`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-[#E6E2DA] rounded-3xl p-6 shadow-xs">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#18252D] mb-3">
              Primary Language for Dialogue
            </label>
            {editing ? (
              <select
                value={draft.preferredLanguage ?? "hi"}
                onChange={(e) => setDraft({ ...draft, preferredLanguage: e.target.value })}
                className="w-full bg-[#F7F5F0] border border-[#E6E2DA] rounded-xl px-4 py-2.5 text-xs text-[#18252D] font-medium focus:outline-none focus:border-[#C47D68]"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name} — {l.nativeName}
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-sm font-semibold text-[#18252D] bg-[#F7F5F0] border border-[#E6E2DA] inline-block px-3.5 py-1.5 rounded-full">
                {LANGUAGES.find((l) => l.code === profile.preferredLanguage)?.name || "Hindi"} (
                {LANGUAGES.find((l) => l.code === profile.preferredLanguage)?.nativeName || "हिंदी"})
              </p>
            )}
            <p className="text-[11px] text-[#999] mt-3 font-serif">
              Conversations are text-based and translated in real-time according to this preference.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
