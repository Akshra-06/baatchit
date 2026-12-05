import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact — Baatchit",
  description:
    "Have a question, suggestion, or just want to say hello? Reach out to the Baatchit team via email or WhatsApp.",
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

