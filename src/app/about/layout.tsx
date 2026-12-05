import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About — Baatchit",
  description:
    "BAATCHIT is a space for meaningful text-based conversations with people you haven't met yet, across languages, backgrounds, and perspectives.",
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

