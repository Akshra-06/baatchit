"use client";

import React from "react";
import {
  Telescope,
  Landmark,
  Scale,
  Compass,
  Smile,
  Sprout,
  BookOpen,
  Film,
  Palette,
  Sparkles,
  MessageSquare,
  type LucideIcon,
} from "lucide-react";

export const TOPIC_ICONS: Record<string, LucideIcon> = {
  science: Telescope,
  history: Landmark,
  politics: Scale,
  philosophy: Compass,
  comedy: Smile,
  life: Sprout,
  books: BookOpen,
  movies: Film,
  culture: Palette,
  random: Sparkles,
};

export default function TopicIcon({
  topicId,
  size = 18,
  className = "",
  strokeWidth = 1.75,
}: {
  topicId?: string;
  size?: number;
  className?: string;
  strokeWidth?: number;
}) {
  const Icon = (topicId && TOPIC_ICONS[topicId]) || MessageSquare;
  return <Icon size={size} strokeWidth={strokeWidth} className={className} />;
}
