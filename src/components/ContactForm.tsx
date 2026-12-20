"use client";

import { FormEvent, useState } from "react";

export default function ContactForm() {
  const [status, setStatus] = useState<{ message: string; kind: "success" | "error" } | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setStatus(null);

    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        setStatus({ message: "Message failed. Please try again.", kind: "error" });
        return;
      }

      form.reset();
      setStatus({ message: "Message sent successfully.", kind: "success" });
    } catch {
      setStatus({ message: "Message failed. Check your connection and try again.", kind: "error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="contact-form" onSubmit={onSubmit}>
      <div className="contact-form-heading">
        <span className="contact-form-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
        </span>
        <div>
          <h3>Send a Message</h3>
          <p>I typically reply within 1–2 business days.</p>
        </div>
      </div>
      <label>
        <span>Name <b aria-hidden="true">*</b></span>
        <span className="contact-input-wrap">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></svg>
          <input type="text" name="name" placeholder="Your name" minLength={2} maxLength={80} autoComplete="name" required />
        </span>
      </label>
      <label>
        <span>Email <b aria-hidden="true">*</b></span>
        <span className="contact-input-wrap">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
          <input type="email" name="email" placeholder="you@example.com" maxLength={120} autoComplete="email" required />
        </span>
      </label>
      <label>
        <span>Message <b aria-hidden="true">*</b></span>
        <span className="contact-input-wrap contact-message-wrap">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15a3 3 0 0 1-3 3H9l-5 3v-3.5A3 3 0 0 1 2 15V7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8Z" /><circle cx="8" cy="11" r=".7" /><circle cx="12" cy="11" r=".7" /><circle cx="16" cy="11" r=".7" /></svg>
          <textarea name="message" rows={5} placeholder="Tell me about your project, idea, or challenge..." minLength={10} maxLength={2000} required></textarea>
        </span>
      </label>
      <label className="contact-honeypot" aria-hidden="true">
        <span>Leave this field empty</span>
        <input name="website" type="text" tabIndex={-1} autoComplete="off" />
      </label>
      <button className="btn btn-primary" type="submit" disabled={loading}>
        <span>{loading ? "Sending..." : "Send Message"}</span>
        <span className="contact-submit-arrow" aria-hidden="true">→</span>
      </button>
      {status ? <p className={`form-status is-${status.kind}`} role="status">{status.message}</p> : null}
    </form>
  );
}
