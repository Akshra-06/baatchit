"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Search,
  MessageCircle,
  Compass,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { authService, isDemoUserId } from "@/services/authService";
import { presenceService } from "@/services/presenceService";
import { conversationService } from "@/services/conversationService";
import { LANGUAGES } from "@/data/languages";
import type { AuthUser, ConversationRequest, Conversation } from "@/types";

const NAV_ITEMS = [
  { href: "/app", label: "Home", icon: Home },
  { href: "/app/find", label: "Find", icon: Search },
  { href: "/app/conversations", label: "Chats", icon: MessageCircle },
  { href: "/app/explore", label: "Explore", icon: Compass },
  { href: "/app/profile", label: "Profile", icon: User },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [incomingRequest, setIncomingRequest] = useState<ConversationRequest | null>(null);
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteError, setInviteError] = useState("");
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);

  useEffect(() => {
    let mounted = true;
    let unsubRequests: (() => void) | undefined;

    const bootstrap = async () => {
      setHydrated(true);
      const u = await authService.refreshSession();
      if (!mounted) return;

      if (!u) {
        await presenceService.cleanup();
        router.replace("/login");
        return;
      }

      setUser(u);

      if (!isDemoUserId(u.id)) {
        await presenceService.init(u);

        // Check if user already has pending requests (survives page refresh)
        const { incoming } = await conversationService.getPendingRequests(u.id);
        if (mounted && incoming.length > 0 && !window.location.pathname.startsWith("/app/room")) {
          setIncomingRequest(incoming[0]);
        }

        // Subscribe to real-time request notifications (both as recipient and requester)
        unsubRequests = conversationService.subscribeToRequests(u.id, {
          onIncomingRequest: (req) => {
            if (!window.location.pathname.startsWith("/app/room")) {
              setInviteError("");
              setIncomingRequest(req);
            }
          },
          onRequestUpdated: (req) => {
            // If current incoming popup was cancelled/expired/handled elsewhere, dismiss it
            setIncomingRequest((curr) =>
              curr && curr.id === req.id && req.status !== "pending" ? null : curr
            );

            // If our outgoing request was accepted, update availability & enter room
            if (req.requesterId === u.id && req.status === "accepted" && req.conversationId) {
              presenceService.setAvailability("busy", req.conversationId);
              router.push(`/app/room?id=${req.conversationId}`);
            }
          },
        });
      }
    };

    bootstrap();

    const authSub = authService.onAuthStateChange((updated) => {
      if (!mounted) return;
      if (!updated) {
        presenceService.cleanup();
        setUser(null);
        router.replace("/login");
      } else {
        setUser(updated);
        if (!isDemoUserId(updated.id)) {
          presenceService.updateUserProfile(updated);
        }
      }
    });

    const handleProfileUpdated = (e: Event) => {
      const detail = (e as CustomEvent<AuthUser>).detail;
      if (detail && mounted) {
        setUser(detail);
        if (!isDemoUserId(detail.id)) {
          presenceService.updateUserProfile(detail);
        }
      }
    };
    window.addEventListener("baatchit:profile-updated", handleProfileUpdated);

    return () => {
      mounted = false;
      unsubRequests?.();
      authSub.unsubscribe();
      window.removeEventListener("baatchit:profile-updated", handleProfileUpdated);
    };
  }, [router]);

  // Reconcile availability with authoritative active conversation state on navigation
  useEffect(() => {
    if (!user || isDemoUserId(user.id)) return;
    let active = true;

    const reconcileAvailability = async () => {
      if (pathname?.startsWith("/app/room")) {
        setActiveConv(null);
        return;
      }
      const ongoing = await conversationService.getActiveConversation(user.id);
      if (!active) return;
      if (ongoing) {
        setActiveConv(ongoing);
        await presenceService.setAvailability("busy", ongoing.id);
      } else {
        setActiveConv(null);
        await presenceService.setAvailability("available");
      }
    };

    reconcileAvailability();
    return () => {
      active = false;
    };
  }, [pathname, user]);

  const handleSignOut = async () => {
    await presenceService.cleanup();
    await authService.signOut();
    router.push("/login");
  };

  const handleAcceptInvite = async () => {
    if (!incomingRequest || inviteLoading) return;
    setInviteLoading(true);
    setInviteError("");
    try {
      const updated = await conversationService.respondToRequest(incomingRequest.id, "accept");
      setIncomingRequest(null);
      if (updated.conversationId) {
        router.push(`/app/room?id=${updated.conversationId}`);
      }
    } catch (err: unknown) {
      setInviteError(err instanceof Error ? err.message : "Could not join conversation.");
    } finally {
      setInviteLoading(false);
    }
  };

  const handleDeclineInvite = async () => {
    if (!incomingRequest || inviteLoading) return;
    setInviteLoading(true);
    try {
      await conversationService.respondToRequest(incomingRequest.id, "decline");
      setIncomingRequest(null);
      setInviteError("");
    } catch (err: unknown) {
      setInviteError(err instanceof Error ? err.message : "Could not decline request.");
    } finally {
      setInviteLoading(false);
    }
  };

  const getLangName = (code?: string) => {
    if (!code) return "Hindi";
    const found = LANGUAGES.find(
      (l) => l.code.toLowerCase() === code.toLowerCase() || l.name.toLowerCase() === code.toLowerCase()
    );
    return found ? found.name : code;
  };

  if (!hydrated || !user) {
    return (
      <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#C47D68] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const isRoom = pathname?.startsWith("/app/room");

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#18252D]">
      {/* Incoming Conversation Invite Modal / Banner */}
      <AnimatePresence>
        {incomingRequest && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -40, scale: 0.95 }}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4"
          >
            <div className="bg-[#18252D] text-white p-5 rounded-2xl shadow-2xl border border-white/10 flex flex-col gap-3 backdrop-blur-md">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#C47D68] text-white flex items-center justify-center font-bold text-sm shadow overflow-hidden">
                    {incomingRequest.requesterAvatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={incomingRequest.requesterAvatar}
                        alt=""
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      (incomingRequest.requesterName || "B").slice(0, 1)
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#8B9E82] animate-ping" />
                      <p className="text-xs font-semibold text-[#8B9E82] uppercase tracking-wider">
                        Conversation Request
                      </p>
                    </div>
                    <h4 className="font-display font-bold text-base text-white">
                      {incomingRequest.requesterName || "Baatchit Member"}
                    </h4>
                    <p className="text-[11px] text-white/60">
                      {getLangName(incomingRequest.requesterLanguage)}
                      {incomingRequest.requesterRegion ? ` · ${incomingRequest.requesterRegion}` : ""}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={inviteLoading}
                  onClick={handleDeclineInvite}
                  className="text-white/50 hover:text-white transition-colors text-xs cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="bg-white/5 rounded-xl p-3 border border-white/10 text-xs text-white/80">
                <span className="text-[#C47D68] font-semibold">Topic: </span>
                <span>{incomingRequest.topic}</span>
              </div>

              {inviteError && (
                <p className="text-xs text-red-300 bg-red-900/30 border border-red-500/30 rounded-lg px-3 py-2">
                  {inviteError}
                </p>
              )}

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={inviteLoading}
                  onClick={handleDeclineInvite}
                  className="flex-1 py-2.5 rounded-xl border border-white/20 text-white/70 hover:text-white text-xs font-medium hover:bg-white/5 transition cursor-pointer disabled:opacity-50"
                >
                  Decline
                </button>
                <button
                  type="button"
                  disabled={inviteLoading}
                  onClick={handleAcceptInvite}
                  className="flex-1 py-2.5 rounded-xl bg-[#C47D68] hover:bg-[#b56e5a] text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md cursor-pointer disabled:opacity-50"
                >
                  <span>{inviteLoading ? "Joining..." : "Accept & Join"}</span>
                  {!inviteLoading && <ArrowRight size={14} />}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Conversation Return Banner when browsing outside room */}
      {!isRoom && activeConv && (
        <div className="md:ml-16 lg:ml-64 bg-[#18252D] text-white px-4 py-2.5 flex items-center justify-between text-xs border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#E6A15C] animate-pulse" />
            <span>
              You are in an active conversation with <strong>{activeConv.participantName}</strong> ({activeConv.topic})
            </span>
          </div>
          <Link
            href={`/app/room?id=${activeConv.id}`}
            className="px-3 py-1 rounded-lg bg-[#C47D68] text-white font-bold hover:bg-[#b56e5a] transition-colors flex items-center gap-1"
          >
            <span>Return to Room</span>
            <ArrowRight size={12} />
          </Link>
        </div>
      )}
      {/* Desktop Sidebar */}
      {!isRoom && (
        <aside className="hidden md:flex flex-col fixed left-0 top-0 h-full w-16 lg:w-64 bg-white border-r border-[#E6E2DA] z-40 shadow-xs">
          {/* Brand Logo */}
          <div className="px-4 lg:px-6 py-6 border-b border-[#E6E2DA]">
            <Link href="/app" className="flex items-center gap-3 group">
              <div className="w-9 h-9 bg-[#C47D68] rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm group-hover:bg-[#b56e5a] transition-colors">
                <span className="text-white font-bold text-base">B</span>
              </div>
              <div className="hidden lg:block">
                <span className="font-display font-bold text-[#18252D] text-lg tracking-tight block leading-tight">
                  Baatchit
                </span>
                <span className="text-[10px] text-[#999] uppercase tracking-wider block">
                  Stranger Connections
                </span>
              </div>
            </Link>
          </div>

          {/* Navigation links */}
          <nav className="flex-1 px-3 py-6 space-y-1.5">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const isActive = href === "/app" ? pathname === "/app" : pathname?.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-3.5 px-3.5 py-3 rounded-2xl transition-all duration-200 group ${
                    isActive
                      ? "bg-[#C47D68]/10 text-[#C47D68] font-semibold"
                      : "text-[#6B6B6B] hover:bg-[#F7F5F0] hover:text-[#18252D]"
                  }`}
                >
                  <Icon size={20} className={isActive ? "text-[#C47D68]" : "text-[#6B6B6B] group-hover:text-[#18252D]"} />
                  <span className="hidden lg:block text-sm">{label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-active"
                      className="hidden lg:block ml-auto w-1.5 h-1.5 rounded-full bg-[#C47D68]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Bottom user & settings area */}
          <div className="px-3 py-4 border-t border-[#E6E2DA] space-y-1.5">
            <Link
              href="/app/settings"
              className={`flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl transition-all ${
                pathname === "/app/settings"
                  ? "bg-[#C47D68]/10 text-[#C47D68] font-semibold"
                  : "text-[#6B6B6B] hover:bg-[#F7F5F0] hover:text-[#18252D]"
              }`}
            >
              <Settings size={19} />
              <span className="hidden lg:block text-sm font-medium">Settings</span>
            </Link>

            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-[#6B6B6B] hover:bg-red-50 hover:text-red-600 transition-all cursor-pointer"
            >
              <LogOut size={19} />
              <span className="hidden lg:block text-sm font-medium">Sign out</span>
            </button>

            {/* Profile badge in sidebar */}
            <div className="hidden lg:flex items-center gap-3 mt-3 px-3.5 py-2.5 bg-[#F7F5F0] rounded-2xl border border-[#E6E2DA]">
              <div className="w-8 h-8 rounded-full bg-[#C47D68]/20 border border-[#C47D68]/30 flex items-center justify-center flex-shrink-0 overflow-hidden">
                {user.profile?.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.profile.avatarUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[#C47D68] text-xs font-bold">
                    {user.profile?.displayName?.[0]?.toUpperCase() ?? "U"}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#18252D] truncate">{user.profile?.displayName}</p>
                <p className="text-[10px] text-[#999] truncate">{user.email}</p>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* Mobile Top Bar */}
      {!isRoom && (
        <header className="md:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b border-[#E6E2DA] shadow-2xs">
          <div className="flex items-center justify-between px-4 h-14">
            <Link href="/app" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#C47D68] rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-sm">B</span>
              </div>
              <span className="font-display font-bold text-[#18252D] text-base">Baatchit</span>
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-[#6B6B6B] hover:bg-[#F7F5F0] cursor-pointer"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </header>
      )}

      {/* Mobile Fullscreen Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ type: "spring", damping: 25 }}
            className="md:hidden fixed inset-0 z-50 bg-[#F7F5F0]"
          >
            <div className="flex flex-col h-full p-4">
              <div className="flex items-center justify-between h-14 border-b border-[#E6E2DA]">
                <span className="font-display font-bold text-[#18252D] text-lg">Menu</span>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-xl text-[#6B6B6B] hover:bg-white"
                >
                  <X size={20} />
                </button>
              </div>
              <nav className="flex-1 py-6 space-y-2">
                {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-4 px-4 py-3.5 rounded-2xl bg-white border border-[#E6E2DA] text-[#18252D] font-medium"
                  >
                    <Icon size={20} className="text-[#C47D68]" />
                    <span>{label}</span>
                  </Link>
                ))}
                <Link
                  href="/app/settings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-4 px-4 py-3.5 rounded-2xl bg-white border border-[#E6E2DA] text-[#18252D] font-medium"
                >
                  <Settings size={20} />
                  <span>Settings</span>
                </Link>
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl bg-red-50 text-red-600 font-medium"
                >
                  <LogOut size={20} />
                  <span>Sign out</span>
                </button>
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Dock */}
      {!isRoom && (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E6E2DA] shadow-lg">
          <div className="flex items-center justify-around h-16 px-2">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const isActive = href === "/app" ? pathname === "/app" : pathname?.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all ${
                    isActive ? "text-[#C47D68] font-bold" : "text-[#999] hover:text-[#18252D]"
                  }`}
                >
                  <Icon size={19} />
                  <span className="text-[10px]">{label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}

      {/* Main Content Area */}
      <main
        className={`${
          !isRoom ? "md:ml-16 lg:ml-64 pb-20 md:pb-10 pt-16 md:pt-0" : ""
        } min-h-screen`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="h-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
