"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Globe, ChevronDown, Menu, X } from "lucide-react";

interface NavbarProps {
  onPrimaryCta: () => void;
  isAuthenticated?: boolean;
}

export default function Navbar({ onPrimaryCta, isAuthenticated = false }: NavbarProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState("EN");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { label: "Explore", href: "/#topics" },
    { label: "How it works", href: "/#how-it-works" },
    { label: "Languages", href: "/#languages" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  const languages = [
    { code: "EN", name: "English" },
    { code: "HI", name: "हिन्दी" },
    { code: "GU", name: "ગુજરાતી" },
    { code: "TA", name: "தமிழ்" },
    { code: "MR", name: "मराठी" },
    { code: "BN", name: "বাংলা" },
  ];

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] as const }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "py-3.5 bg-[#F5F0E8]/94 backdrop-blur-xl border-b border-[#D8D2C8]/70 shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
          : "py-5 bg-transparent"
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-1.5 group">
          <span className="font-display font-bold text-[22px] tracking-tight text-[#1A1A1A]">
            Baatchit
          </span>
          <span className="w-2 h-2 rounded-full bg-[#C47D68] group-hover:scale-125 transition-transform duration-300" />
        </Link>

        {/* Center Nav */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Primary navigation">
          {links.map((l) => {
            const isActive = !l.href.startsWith("/#") && pathname === l.href;
            return (
              <Link
                key={l.label}
                href={l.href}
                className={`text-[13px] transition-colors duration-200 tracking-wide ${
                  isActive
                    ? "text-[#1A1A1A] font-medium underline underline-offset-8 decoration-[#C47D68] decoration-2"
                    : "text-[#6B6B6B] hover:text-[#1A1A1A] font-normal"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-4 sm:gap-6">
          {/* Language Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setLangMenuOpen(!langMenuOpen)}
              className="flex items-center gap-1.5 text-xs font-medium text-[#1A1A1A] hover:text-[#C47D68] transition-colors cursor-pointer py-1.5 px-2.5 rounded-full hover:bg-black/5"
            >
              <Globe className="w-3.5 h-3.5 text-[#6B6B6B]" />
              <span>{selectedLang}</span>
              <ChevronDown className="w-3 h-3 text-[#6B6B6B]" />
            </button>

            <AnimatePresence>
              {langMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-36 bg-white rounded-2xl shadow-xl border border-[#D8D2C8] py-2 z-50 overflow-hidden"
                >
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setSelectedLang(lang.code);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full px-3.5 py-1.5 text-left text-xs flex items-center justify-between hover:bg-[#FAF7F2] transition-colors cursor-pointer ${
                        selectedLang === lang.code
                          ? "text-[#C47D68] font-semibold"
                          : "text-[#1A1A1A]"
                      }`}
                    >
                      <span>{lang.name}</span>
                      <span className="text-[10px] text-[#999999]">{lang.code}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {!isAuthenticated && (
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center text-[13px] text-[#6B6B6B] hover:text-[#1A1A1A] transition-colors font-medium"
            >
              Sign in
            </Link>
          )}

          {/* Primary CTA button */}
          <button
            type="button"
            onClick={onPrimaryCta}
            className="hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A1A1A] text-[#F5F0E8] hover:bg-[#2D2D2D] transition-all duration-300 text-[13px] font-medium group cursor-pointer shadow-sm"
          >
            <span>Let&apos;s talk</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#C47D68] group-hover:translate-x-0.5 transition-transform duration-200" />
          </button>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            className="md:hidden w-8 h-8 rounded-full border border-[#D8D2C8] flex items-center justify-center text-[#1A1A1A] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-[#FAF7F2] border-b border-[#D8D2C8] px-6 py-4 space-y-3"
          >
            {links.map((l) => {
              const isActive = !l.href.startsWith("/#") && pathname === l.href;
              return (
                <Link
                  key={l.label}
                  href={l.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block text-sm py-1 font-medium ${
                    isActive ? "text-[#C47D68]" : "text-[#1A1A1A]"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
            {!isAuthenticated && (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm text-[#6B6B6B] hover:text-[#1A1A1A] py-1 font-medium"
              >
                Sign in
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onPrimaryCta();
              }}
              className="w-full mt-2 py-2.5 rounded-full bg-[#1A1A1A] text-[#F5F0E8] text-xs font-medium flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Let&apos;s talk</span>
              <ArrowRight className="w-3 h-3 text-[#C47D68]" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
