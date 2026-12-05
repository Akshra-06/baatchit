"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, LogOut, Trash2, Bell, Shield, Globe, Eye, Moon, AlertTriangle, Check } from "lucide-react";
import { authService, isDemoUserId } from "@/services/authService";
import { presenceService } from "@/services/presenceService";
import { preferencesService } from "@/services/preferencesService";
import type { AppSettings, AuthUser } from "@/types";

const SETTINGS_KEY = "baatchit_settings";

function loadSettings(): AppSettings {
  if (typeof window === "undefined") return authService.getDefaultSettings() as AppSettings;
  const stored = localStorage.getItem(SETTINGS_KEY);
  return stored ? JSON.parse(stored) : authService.getDefaultSettings();
}

function saveSettings(s: AppSettings) {
  if (typeof window !== "undefined") localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      className={`relative w-11 h-6 rounded-full transition-colors duration-200 cursor-pointer ${
        on ? "bg-[#C47D68]" : "bg-[#E6E2DA]"
      }`}
    >
      <motion.div
        animate={{ x: on ? 22 : 2 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-xs"
      />
    </button>
  );
}

function SettingsRow({
  icon: Icon,
  label,
  desc,
  children,
}: {
  icon: React.ElementType;
  label: string;
  desc?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4 border-b border-[#E6E2DA]/60 last:border-0">
      <div className="flex items-center gap-3.5">
        <div className="w-9 h-9 rounded-xl bg-[#F7F5F0] border border-[#E6E2DA] flex items-center justify-center flex-shrink-0 text-[#18252D]/70">
          <Icon size={16} />
        </div>
        <div>
          <p className="text-sm font-semibold text-[#18252D]">{label}</p>
          {desc && <p className="text-xs text-[#6B6B6B] mt-0.5">{desc}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const [settings, setSettings] = useState<AppSettings>(authService.getDefaultSettings() as AppSettings);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    const init = async () => {
      const local = loadSettings();
      const u = await authService.refreshSession();
      if (!active) return;
      setUser(u);

      if (u && !isDemoUserId(u.id)) {
        const dbPrefs = await preferencesService.getPreferences(u.id);
        if (!active) return;
        setSettings({
          ...local,
          translationView: dbPrefs.translationView,
          defaultLanguage: u.profile?.preferredLanguage || local.defaultLanguage,
        });
      } else {
        setSettings(local);
      }
      setHydrated(true);
    };
    init();
    return () => {
      active = false;
    };
  }, []);

  const update = (patch: Partial<AppSettings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveSettings(next);

    if (user && !isDemoUserId(user.id)) {
      if (patch.translationView !== undefined) {
        preferencesService.updatePreferences(user.id, {
          translationView: patch.translationView,
        });
      }
      if (patch.defaultLanguage !== undefined) {
        authService.updateProfile({ preferredLanguage: patch.defaultLanguage }).catch(() => {});
      }
    }

    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const handleLogout = async () => {
    await presenceService.cleanup();
    await authService.signOut();
    router.push("/login");
  };

  if (!hydrated) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#C47D68]">
          Preferences & Controls
        </span>
        <h1 className="font-display text-3xl font-bold text-[#18252D] tracking-tight mt-1">
          Settings
        </h1>
        <p className="text-sm text-[#6B6B6B] font-serif mt-1">
          Customise your conversation atmosphere, translation, and account security.
        </p>
      </div>

      {/* Account Info Pill */}
      <div className="bg-white border border-[#E6E2DA] rounded-3xl p-5 sm:p-6 shadow-xs flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-[#C47D68]/15 border border-[#C47D68]/30 flex items-center justify-center flex-shrink-0 overflow-hidden">
          {user?.profile?.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.profile.avatarUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            <span className="font-display text-xl font-bold text-[#C47D68]">
              {user?.profile?.displayName?.[0]?.toUpperCase() ?? "U"}
            </span>
          )}
        </div>
        <div className="min-w-0">
          <p className="font-bold text-base text-[#18252D] truncate">
            {user?.profile?.displayName ?? "Demo User"}
          </p>
          <p className="text-xs text-[#6B6B6B] truncate">{user?.email}</p>
        </div>
        <button
          onClick={() => router.push("/app/profile")}
          className="ml-auto flex-shrink-0 text-xs text-[#C47D68] font-bold hover:text-[#b56e5a] transition-colors bg-[#C47D68]/10 px-3 py-1.5 rounded-full"
        >
          Edit Profile
        </button>
      </div>

      {/* Notifications */}
      <div className="bg-white border border-[#E6E2DA] rounded-3xl px-6 py-2 shadow-xs">
        <p className="text-xs font-bold text-[#18252D] uppercase tracking-wider pt-5 pb-2">
          Notifications
        </p>
        <SettingsRow icon={Bell} label="New incoming messages" desc="Receive prompt notifications during live chats">
          <Toggle
            on={settings.notifications.newMessages}
            onChange={(v) => update({ notifications: { ...settings.notifications, newMessages: v } })}
          />
        </SettingsRow>
        <SettingsRow icon={Bell} label="New match connection" desc="When a compatible conversational partner is found">
          <Toggle
            on={settings.notifications.newMatches}
            onChange={(v) => update({ notifications: { ...settings.notifications, newMatches: v } })}
          />
        </SettingsRow>
        <SettingsRow icon={Bell} label="Curated cultural prompts" desc="Daily questions and platform announcements">
          <Toggle
            on={settings.notifications.platform}
            onChange={(v) => update({ notifications: { ...settings.notifications, platform: v } })}
          />
        </SettingsRow>
      </div>

      {/* Privacy */}
      <div className="bg-white border border-[#E6E2DA] rounded-3xl px-6 py-2 shadow-xs">
        <p className="text-xs font-bold text-[#18252D] uppercase tracking-wider pt-5 pb-2">
          Privacy & Visibility
        </p>
        <SettingsRow icon={Eye} label="Share general region" desc="Match partners see your state (e.g. Maharashtra, Punjab)">
          <Toggle
            on={settings.privacy.showRegion}
            onChange={(v) => update({ privacy: { ...settings.privacy, showRegion: v } })}
          />
        </SettingsRow>
        <SettingsRow icon={Eye} label="Display spoken languages" desc="Visible on your match card to facilitate communication">
          <Toggle
            on={settings.privacy.showLanguages}
            onChange={(v) => update({ privacy: { ...settings.privacy, showLanguages: v } })}
          />
        </SettingsRow>
      </div>

      {/* Translation */}
      <div className="bg-white border border-[#E6E2DA] rounded-3xl px-6 py-2 shadow-xs">
        <p className="text-xs font-bold text-[#18252D] uppercase tracking-wider pt-5 pb-2">
          Multilingual Translation
        </p>
        <SettingsRow icon={Globe} label="Default translation view" desc="How auto-translated messages appear in chat">
          <select
            value={settings.translationView}
            onChange={(e) => update({ translationView: e.target.value as AppSettings["translationView"] })}
            className="text-xs bg-[#F7F5F0] border border-[#E6E2DA] rounded-xl px-3 py-2 text-[#18252D] font-medium focus:outline-none focus:border-[#C47D68]"
          >
            <option value="translated">Translated into my tongue</option>
            <option value="original">Original language only</option>
            <option value="both">Both (Original + Translation)</option>
          </select>
        </SettingsRow>
      </div>

      {/* Appearance */}
      <div className="bg-white border border-[#E6E2DA] rounded-3xl px-6 py-2 shadow-xs">
        <p className="text-xs font-bold text-[#18252D] uppercase tracking-wider pt-5 pb-2">
          Visual Theme
        </p>
        <SettingsRow icon={Moon} label="Color appearance" desc="Warm ivory & charcoal is the active editorial theme">
          <select
            value={settings.theme}
            onChange={(e) => update({ theme: e.target.value as AppSettings["theme"] })}
            className="text-xs bg-[#F7F5F0] border border-[#E6E2DA] rounded-xl px-3 py-2 text-[#18252D] font-medium focus:outline-none focus:border-[#C47D68]"
          >
            <option value="light">Warm Ivory (Default)</option>
            <option value="system">System Preference</option>
            <option value="dark">Deep Charcoal (Night mode)</option>
          </select>
        </SettingsRow>
      </div>

      {/* Account Danger Zone */}
      <div className="bg-white border border-[#E6E2DA] rounded-3xl px-6 py-2 shadow-xs">
        <p className="text-xs font-bold text-[#18252D] uppercase tracking-wider pt-5 pb-2">
          Account Actions
        </p>
        <button
          type="button"
          onClick={() => setShowLogoutConfirm(true)}
          className="w-full flex items-center gap-3.5 py-4 border-b border-[#E6E2DA]/60 text-left cursor-pointer hover:opacity-80 transition-opacity"
        >
          <div className="w-9 h-9 rounded-xl bg-[#F7F5F0] border border-[#E6E2DA] flex items-center justify-center text-[#18252D]">
            <LogOut size={16} />
          </div>
          <span className="text-sm font-semibold text-[#18252D]">Sign Out of Portal</span>
          <ChevronRight size={16} className="ml-auto text-[#999]" />
        </button>

        <button
          type="button"
          onClick={() => setShowDeleteConfirm(true)}
          className="w-full flex items-center gap-3.5 py-4 text-left cursor-pointer hover:opacity-80 transition-opacity"
        >
          <div className="w-9 h-9 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center text-red-500">
            <Trash2 size={16} />
          </div>
          <div>
            <span className="text-sm font-semibold text-red-600">Reset Demo Account</span>
            <p className="text-xs text-[#999]">Clears your local demo conversations</p>
          </div>
          <ChevronRight size={16} className="ml-auto text-[#999]" />
        </button>
      </div>

      {/* Saved Toast */}
      <AnimatePresence>
        {saved && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 bg-[#18252D] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-xl flex items-center gap-1.5 z-50"
          >
            <Check size={14} className="text-[#8B9E82]" /> Settings updated
          </motion.div>
        )}
      </AnimatePresence>

      {/* Logout confirm modal */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setShowLogoutConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border border-[#E6E2DA] rounded-3xl p-6 sm:p-7 w-full max-w-sm shadow-2xl"
            >
              <h3 className="font-display font-bold text-xl text-[#18252D] mb-1">
                Sign out of Baatchit?
              </h3>
              <p className="text-xs text-[#6B6B6B] mb-6 font-serif">
                Your demo data is stored locally in your browser.
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex-1 border border-[#E6E2DA] bg-[#F7F5F0] text-[#18252D] py-3 rounded-xl text-xs font-semibold hover:bg-[#E6E2DA] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex-1 bg-[#18252D] text-white py-3 rounded-xl text-xs font-bold hover:bg-[#243540] transition-colors cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete confirm modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setShowDeleteConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border border-[#E6E2DA] rounded-3xl p-6 sm:p-7 w-full max-w-sm shadow-2xl"
            >
              <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center mb-4 text-red-500">
                <AlertTriangle size={24} />
              </div>
              <h3 className="font-display font-bold text-xl text-[#18252D] mb-1">
                Reset Demo Account?
              </h3>
              <p className="text-xs text-[#6B6B6B] mb-2 leading-relaxed">
                This will clear your local messages and restart onboarding.
              </p>
              <p className="text-[11px] text-[#C47D68] bg-[#C47D68]/10 p-3 rounded-xl mb-6">
                Demo mode: No remote server data will be affected.
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 border border-[#E6E2DA] bg-[#F7F5F0] text-[#18252D] py-3 rounded-xl text-xs font-semibold hover:bg-[#E6E2DA] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex-1 bg-red-600 text-white py-3 rounded-xl text-xs font-bold hover:bg-red-700 transition-colors cursor-pointer"
                >
                  Reset Account
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
