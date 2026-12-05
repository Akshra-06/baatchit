"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Mail,
  MessageCircle,
  ArrowUpRight,
  Send,
  AlertCircle,
  Info,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useLetsTalkNavigation } from "@/hooks/useLetsTalkNavigation";

interface ContactFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface ContactFormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const EMAIL_ADDRESS = "akshraahuja06@gmail.com";
const WHATSAPP_DISPLAY = "+91 96712 29386";
const WHATSAPP_URL = "https://wa.me/919671229386";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateForm(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Please enter your name.";
  }

  const trimmedEmail = values.email.trim();
  if (!trimmedEmail) {
    errors.email = "Please enter your email address.";
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.subject.trim()) {
    errors.subject = "Please add a short subject.";
  }

  if (!values.message.trim()) {
    errors.message = "Please write a message before submitting.";
  } else if (values.message.trim().length < 10) {
    errors.message = "Please write at least 10 characters so we have enough context.";
  }

  return errors;
}

export default function ContactPage() {
  const { isAuthenticated, handleLetsTalk } = useLetsTalkNavigation();
  const [values, setValues] = useState<ContactFormValues>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submissionNotice, setSubmissionNotice] = useState(false);

  const handleChange = (field: keyof ContactFormValues, nextValue: string) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submissionNotice) {
      setSubmissionNotice(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateForm(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setSubmissionNotice(false);
      return;
    }

    // No backend email integration is configured yet; surface an honest status
    // rather than simulating a successful send.
    setSubmissionNotice(true);
  };

  const prefilledMailto = `mailto:${EMAIL_ADDRESS}?subject=${encodeURIComponent(
    values.subject.trim() || "Hello from Baatchit"
  )}&body=${encodeURIComponent(
    `Name: ${values.name.trim()}\nEmail: ${values.email.trim()}\n\n${values.message.trim()}`
  )}`;

  const inputBaseClass =
    "w-full rounded-xl border bg-[#FDFCFA] px-4 py-3 text-sm text-[#18252D] placeholder:text-[#999999] focus:outline-none focus:ring-2 transition-colors";

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#18252D] overflow-x-hidden selection:bg-[#C47D68] selection:text-white">
      <Navbar onPrimaryCta={() => handleLetsTalk()} isAuthenticated={isAuthenticated} />

      {/* 1. Editorial Hero */}
      <section className="pt-32 sm:pt-40 pb-14 sm:pb-20 border-b border-[#E6E2DA]">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] as const }}
            className="max-w-3xl space-y-5"
          >
            <div className="inline-flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#C47D68]" />
              <span className="text-xs uppercase tracking-[0.22em] text-[#C47D68] font-medium">
                Contact Us
              </span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-display font-bold tracking-tight text-[#18252D] leading-[1.06]">
              We&apos;d love to{" "}
              <span className="font-serif italic font-normal text-[#C47D68]">
                hear from you.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#4A555C] max-w-xl leading-relaxed font-normal">
              Have a question, suggestion, or just want to say hello? Reach out to us.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 2. Direct Contact Options + Contact Form */}
      <section className="py-16 sm:py-24">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left Column: Direct Channels */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] as const }}
              className="lg:col-span-5 space-y-8"
            >
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#8B9E82] font-medium mb-2">
                  Direct Channels
                </p>
                <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-[#18252D]">
                  Start a direct note.
                </h2>
              </div>

              <div className="divide-y divide-[#E6E2DA] border-t border-b border-[#E6E2DA]">
                {/* Email */}
                <div className="py-7 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full border border-[#E6E2DA] bg-[#FAF7F2] flex items-center justify-center">
                      <Mail className="w-4 h-4 text-[#C47D68]" />
                    </div>
                    <span className="text-xs uppercase tracking-[0.18em] text-[#6B6B6B] font-medium">
                      Email
                    </span>
                  </div>

                  <a
                    href={`mailto:${EMAIL_ADDRESS}`}
                    className="inline-flex items-center gap-2 text-lg sm:text-xl font-display font-semibold text-[#18252D] hover:text-[#C47D68] transition-colors break-all"
                  >
                    <span>{EMAIL_ADDRESS}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0 text-[#C47D68]" />
                  </a>

                  <p className="text-xs text-[#6B6B6B] leading-relaxed">
                    Best for thoughtful feedback, partnership notes, or support questions.
                  </p>
                </div>

                {/* WhatsApp */}
                <div className="py-7 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full border border-[#E6E2DA] bg-[#FAF7F2] flex items-center justify-center">
                      <MessageCircle className="w-4 h-4 text-[#8B9E82]" />
                    </div>
                    <span className="text-xs uppercase tracking-[0.18em] text-[#6B6B6B] font-medium">
                      WhatsApp
                    </span>
                  </div>

                  <p className="text-lg sm:text-xl font-display font-semibold text-[#18252D]">
                    {WHATSAPP_DISPLAY}
                  </p>

                  <div>
                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#18252D] text-[#F7F5F0] hover:bg-[#23343E] transition-all duration-300 text-xs font-medium shadow-sm group"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#A8B8A2]" />
                      <span>Chat on WhatsApp</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#C47D68] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Validated Contact Form */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] as const }}
              className="lg:col-span-7"
            >
              <div className="rounded-3xl border border-[#E6E2DA] bg-[#FAF7F2] p-6 sm:p-10">
                <div className="mb-8 space-y-2">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#C47D68] font-medium">
                    Write to us
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-[#18252D]">
                    Send a message
                  </h2>
                  <p className="text-xs sm:text-sm text-[#6B6B6B]">
                    Fill in your note below to validate your message or prepare it for email.
                  </p>
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Name */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-name"
                        className="block text-xs uppercase tracking-[0.14em] text-[#4A555C] font-medium"
                      >
                        Name
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        value={values.name}
                        onChange={(e) => handleChange("name", e.target.value)}
                        placeholder="Your name"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? "contact-name-error" : undefined}
                        className={`${inputBaseClass} ${
                          errors.name
                            ? "border-[#C47D68] focus:ring-[#C47D68]/25"
                            : "border-[#E6E2DA] focus:border-[#18252D] focus:ring-[#18252D]/10"
                        }`}
                      />
                      {errors.name && (
                        <p
                          id="contact-name-error"
                          className="flex items-center gap-1.5 text-xs text-[#B06B55]"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errors.name}</span>
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-email"
                        className="block text-xs uppercase tracking-[0.14em] text-[#4A555C] font-medium"
                      >
                        Email
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={values.email}
                        onChange={(e) => handleChange("email", e.target.value)}
                        placeholder="you@example.com"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? "contact-email-error" : undefined}
                        className={`${inputBaseClass} ${
                          errors.email
                            ? "border-[#C47D68] focus:ring-[#C47D68]/25"
                            : "border-[#E6E2DA] focus:border-[#18252D] focus:ring-[#18252D]/10"
                        }`}
                      />
                      {errors.email && (
                        <p
                          id="contact-email-error"
                          className="flex items-center gap-1.5 text-xs text-[#B06B55]"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errors.email}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Subject */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs uppercase tracking-[0.14em] text-[#4A555C] font-medium"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      value={values.subject}
                      onChange={(e) => handleChange("subject", e.target.value)}
                      placeholder="What is this about?"
                      aria-invalid={Boolean(errors.subject)}
                      aria-describedby={errors.subject ? "contact-subject-error" : undefined}
                      className={`${inputBaseClass} ${
                        errors.subject
                          ? "border-[#C47D68] focus:ring-[#C47D68]/25"
                          : "border-[#E6E2DA] focus:border-[#18252D] focus:ring-[#18252D]/10"
                      }`}
                    />
                    {errors.subject && (
                      <p
                        id="contact-subject-error"
                        className="flex items-center gap-1.5 text-xs text-[#B06B55]"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.subject}</span>
                      </p>
                    )}
                  </div>

                  {/* Message */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-message"
                      className="block text-xs uppercase tracking-[0.14em] text-[#4A555C] font-medium"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      value={values.message}
                      onChange={(e) => handleChange("message", e.target.value)}
                      placeholder="Share your question, idea, or note..."
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? "contact-message-error" : undefined}
                      className={`${inputBaseClass} resize-y min-h-[130px] ${
                        errors.message
                          ? "border-[#C47D68] focus:ring-[#C47D68]/25"
                          : "border-[#E6E2DA] focus:border-[#18252D] focus:ring-[#18252D]/10"
                      }`}
                    />
                    {errors.message && (
                      <p
                        id="contact-message-error"
                        className="flex items-center gap-1.5 text-xs text-[#B06B55]"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.message}</span>
                      </p>
                    )}
                  </div>

                  {/* Honest Backend Notice after valid form submission */}
                  {submissionNotice && (
                    <div
                      role="status"
                      className="rounded-2xl border border-[#C47D68]/40 bg-[#F7F5F0] p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex items-start gap-3">
                        <Info className="w-4 h-4 text-[#C47D68] shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-[#18252D]">
                            Direct form submission is not yet available
                          </p>
                          <p className="text-xs sm:text-sm text-[#4A555C] leading-relaxed">
                            This website does not have an email delivery backend connected yet, so your message was not sent automatically. You can send this note right away using your email client or reach us on WhatsApp.
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 pl-7">
                        <a
                          href={prefilledMailto}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#18252D] text-[#F7F5F0] hover:bg-[#23343E] text-xs font-medium transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5 text-[#C47D68]" />
                          <span>Open in Email App</span>
                        </a>
                        <a
                          href={WHATSAPP_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E6E2DA] bg-[#FDFCFA] text-[#18252D] hover:border-[#A8B8A2] text-xs font-medium transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-[#8B9E82]" />
                          <span>Chat on WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  )}

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <button
                      type="submit"
                      className="px-8 py-3.5 rounded-full bg-[#18252D] text-[#F7F5F0] hover:bg-[#23343E] text-sm font-medium inline-flex items-center justify-center gap-2.5 group transition-all duration-300 shadow-sm cursor-pointer"
                    >
                      <span>Send Message</span>
                      <Send className="w-3.5 h-3.5 text-[#C47D68] group-hover:translate-x-0.5 transition-transform" />
                    </button>

                    <span className="text-xs text-[#6B6B6B]">
                      Email &amp; WhatsApp responses connect directly.
                    </span>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}

