"use client";

import React, { useState, useRef, useEffect } from "react";

export interface MediaDisplayProps {
  videoSrc?: string;
  imageSrc: string;
  poster?: string;
  alt: string;
  aspectRatio?: "16/9" | "4/3" | "3/2" | "1/1" | "3/4" | "4/5" | "2/3" | "21/9" | "auto";
  className?: string;
  overlayGradient?: "none" | "subtle" | "strong" | "bottom";
  hoverZoom?: boolean;
  badge?: string;
  caption?: string;
  priority?: boolean;
  onLoaded?: () => void;
}

const ASPECT_RATIO_CLASSES: Record<string, string> = {
  "16/9": "aspect-video",
  "4/3": "aspect-[4/3]",
  "3/2": "aspect-[3/2]",
  "1/1": "aspect-square",
  "3/4": "aspect-[3/4]",
  "4/5": "aspect-[4/5]",
  "2/3": "aspect-[2/3]",
  "21/9": "aspect-[21/9]",
  "auto": "",
};

export default function MediaDisplay({
  videoSrc,
  imageSrc,
  poster,
  alt,
  aspectRatio = "16/9",
  className = "",
  overlayGradient = "none",
  hoverZoom = false,
  badge,
  caption,
  priority = false,
  onLoaded,
}: MediaDisplayProps) {
  const [videoError, setVideoError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // IntersectionObserver to auto-play only when in viewport and pause when hidden
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsInView(entry.isIntersecting);
          if (videoRef.current) {
            if (entry.isIntersecting && !videoError) {
              videoRef.current.play().catch(() => {
                // Autoplay blocked or not supported, fall back to image
              });
            } else {
              videoRef.current.pause();
            }
          }
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [videoError]);

  const handleMediaLoaded = () => {
    setIsLoaded(true);
    onLoaded?.();
  };

  const hasVideo = Boolean(videoSrc && !videoError);
  const aspectClass = ASPECT_RATIO_CLASSES[aspectRatio] || "";

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-2xl bg-[#E6E2DA]/50 ${aspectClass} ${className} group`}
    >
      {/* Fallback & Poster Image */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={poster || imageSrc}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        onLoad={handleMediaLoaded}
        className={`w-full h-full object-cover transition-transform duration-700 ease-out ${
          hoverZoom ? "group-hover:scale-[1.025]" : ""
        } ${hasVideo && isLoaded ? "absolute inset-0 -z-10" : ""}`}
      />

      {/* Atmospheric Video Loop */}
      {hasVideo && (
        <video
          ref={videoRef}
          src={videoSrc}
          poster={poster || imageSrc}
          muted
          loop
          playsInline
          autoPlay={priority || isInView}
          preload={priority ? "auto" : "metadata"}
          onError={() => setVideoError(true)}
          onCanPlayThrough={handleMediaLoaded}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-out ${
            isLoaded ? "opacity-100" : "opacity-0"
          } ${hoverZoom ? "group-hover:scale-105" : ""}`}
        />
      )}

      {/* Gradients */}
      {overlayGradient === "subtle" && (
        <div className="absolute inset-0 bg-gradient-to-t from-[#18252D]/60 via-[#18252D]/10 to-transparent pointer-events-none" />
      )}
      {overlayGradient === "strong" && (
        <div className="absolute inset-0 bg-gradient-to-t from-[#18252D]/80 via-[#18252D]/30 to-[#18252D]/10 pointer-events-none" />
      )}
      {overlayGradient === "bottom" && (
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />
      )}

      {/* Optional Badge */}
      {badge && (
        <div className="absolute top-3 left-3 z-10">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/90 backdrop-blur-md text-[#18252D] shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C47D68] animate-pulse" />
            {badge}
          </span>
        </div>
      )}

      {/* Optional Caption */}
      {caption && (
        <div className="absolute bottom-3 left-3 right-3 z-10 text-left pointer-events-none">
          <p className="text-white text-xs font-medium drop-shadow-sm line-clamp-1">{caption}</p>
        </div>
      )}
    </div>
  );
}
