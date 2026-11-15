"use client";

import React, { useEffect, useState } from "react";

export default function CursorFollower() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState("the bridge");

  const cues = ["the bridge", "listen", "संवाद", "speak freely", "zero baggage", "உரையாடல்"];

  useEffect(() => {
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (isTouch) return;

    let cueIndex = 0;
    const interval = setInterval(() => {
      cueIndex = (cueIndex + 1) % cues.length;
      setLabel(cues[cueIndex]);
    }, 4000);

    const handleMouseMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      if (!visible) setVisible(true);
    };

    const handleMouseLeave = () => {
      setVisible(false);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      clearInterval(interval);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [visible, cues]);

  if (!visible) return null;

  return (
    <div
      className="fixed z-50 pointer-events-none transition-transform duration-75 ease-out hidden lg:block"
      style={{
        transform: `translate3d(${pos.x + 16}px, ${pos.y + 16}px, 0)`,
      }}
      aria-hidden="true"
    >
      <div className="bg-[#0D0C13] text-[#FAF8F5] text-[10px] font-mono px-2 py-0.5 rounded-full border border-hairline-dark shadow-sm flex items-center gap-1.5 opacity-80">
        <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B2B]" />
        <span>{label}</span>
      </div>
    </div>
  );
}
