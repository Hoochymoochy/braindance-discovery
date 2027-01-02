"use client";

import { useState } from "react";
import Link from "next/link";
import { addContact } from "@/app/lib/utils/contact";

export default function ContactPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await addContact(email.trim(), message.trim());
      setSubmitted(true);
      setEmail("");
      setMessage("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Your message could not be sent. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative text-zinc-900 dark:text-zinc-100">
      <section className="container mx-auto px-4 py-10 pb-16 md:py-16 md:pb-20">
        <div className="mx-auto max-w-3xl rounded-2xl p-6 glass-bends sm:p-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-zinc-500 dark:text-zinc-400">
            Support
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-[-0.04em] text-zinc-900 dark:text-zinc-50 sm:text-4xl">
            Contact
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-7 text-zinc-600 dark:text-zinc-300">
            Send a message about the catalog, partnerships, merchandise orders,
            your account, or a privacy request. We will reply to the email
            address you provide.
          </p>

          {submitted ? (
            <div className="mt-8 rounded-xl border border-black/8 bg-white/60 px-5 py-6 dark:border-white/10 dark:bg-white/5">
              <h2 className="text-lg font-semibold tracking-[-0.02em] text-zinc-900 dark:text-zinc-50">
                Message received
              </h2>
              <p className="mt-2 text-[15px] leading-7 text-zinc-600 dark:text-zinc-300">
                Thank you. We will review your message and respond if a reply is
                needed.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-zinc-900 px-5 text-sm font-medium text-white transition-[background-color,transform] duration-bends-fast ease-bends hover:bg-zinc-800 active:scale-[0.99] dark:bg-brand-from dark:text-zinc-950 dark:hover:bg-brand-via"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              {error ? (
                <p
                  className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300"
                  role="alert"
                >
                  {error}
                </p>
              ) : null}

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-100"
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  disabled={submitting}
                  className="input-bends h-12 rounded-xl px-4 disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-100"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help?"
                  required
                  disabled={submitting}
                  rows={7}
                  className="input-bends min-h-[160px] resize-y rounded-xl px-4 py-3 disabled:opacity-60"
                />
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm leading-6 text-zinc-500 dark:text-zinc-400">
                  We use your email only to respond. See our{" "}
                  <Link
                    href="/policy#privacy"
                    className="font-medium text-zinc-700 underline underline-offset-2 hover:text-brand-via dark:text-zinc-200"
                  >
                    Privacy Policy
                  </Link>
                  .
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-zinc-900 px-6 text-sm font-medium text-white transition-[background-color,transform] duration-bends-fast ease-bends hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-brand-from dark:text-zinc-950 dark:hover:bg-brand-via"
                >
                  {submitting ? "Sending…" : "Send message"}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
