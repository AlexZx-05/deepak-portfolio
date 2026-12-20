"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
};

export default function ChatWidget() {
  const widgetRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", text: "Hi, I'm Deepak's AI assistant. Ask me about my projects, technical skills, services, or experience." }
  ]);
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    const openChat = () => setOpen(true);
    window.addEventListener("portfolio:open-chat", openChat);
    return () => window.removeEventListener("portfolio:open-chat", openChat);
  }, []);

  useEffect(() => {
    if (!open || !messagesRef.current) return;
    messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [messages, loading, open]);

  useEffect(() => {
    const widget = widgetRef.current;
    const submit = document.querySelector<HTMLButtonElement>("#contact .contact-form button[type='submit']");
    if (!widget || !submit) return;

    const mobile = window.matchMedia("(max-width: 767.98px)");
    const visualViewport = window.visualViewport;
    const clearMobileOffsets = () => {
      widget.style.removeProperty("--chat-clearance");
      widget.style.removeProperty("--chat-keyboard-offset");
      widget.style.removeProperty("--chat-visual-viewport-height");
    };
    const updatePosition = () => {
      if (!mobile.matches) {
        clearMobileOffsets();
        return;
      }

      const visibleHeight = visualViewport?.height ?? window.innerHeight;
      const keyboardOffset = visualViewport
        ? Math.max(0, window.innerHeight - (visualViewport.height + visualViewport.offsetTop))
        : 0;
      widget.style.setProperty("--chat-visual-viewport-height", `${visibleHeight}px`);
      widget.style.setProperty("--chat-keyboard-offset", `${keyboardOffset}px`);

      if (open) {
        widget.style.removeProperty("--chat-clearance");
        return;
      }

      const widgetRect = widget.getBoundingClientRect();
      const submitRect = submit.getBoundingClientRect();
      const currentClearance = Number.parseFloat(widget.style.getPropertyValue("--chat-clearance")) || 0;
      const baseTop = widgetRect.top + currentClearance;
      const baseBottom = widgetRect.bottom + currentClearance;
      const overlapsHorizontally = widgetRect.left < submitRect.right && widgetRect.right > submitRect.left;
      const overlapsVertically = baseTop < submitRect.bottom && baseBottom > submitRect.top;
      const clearance = overlapsHorizontally && overlapsVertically
        ? Math.ceil(baseBottom - submitRect.top + 12)
        : 0;

      if (clearance > 0) {
        widget.style.setProperty("--chat-clearance", `${clearance}px`);
      } else {
        widget.style.removeProperty("--chat-clearance");
      }
    };

    window.addEventListener("scroll", updatePosition, { passive: true });
    window.addEventListener("resize", updatePosition, { passive: true });
    mobile.addEventListener("change", updatePosition);
    visualViewport?.addEventListener("resize", updatePosition);
    visualViewport?.addEventListener("scroll", updatePosition);
    updatePosition();

    return () => {
      window.removeEventListener("scroll", updatePosition);
      window.removeEventListener("resize", updatePosition);
      mobile.removeEventListener("change", updatePosition);
      visualViewport?.removeEventListener("resize", updatePosition);
      visualViewport?.removeEventListener("scroll", updatePosition);
    };
  }, [open]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();

    if (!text || loadingRef.current) return;

    setMessages((current) => [...current, { role: "user", text }]);
    loadingRef.current = true;
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: messages.slice(-10).map((message) => ({ role: message.role, text: message.text }))
        })
      });
      const data: { reply?: string; error?: string } = await response.json();

      if (!response.ok) {
        setMessages((current) => [...current, {
          role: "assistant",
          text: data.error || "Sorry, I couldn't get a response just now. Please try again."
        }]);
        return;
      }

      setMessages((current) => [...current, {
        role: "assistant",
        text: data.reply || "Sorry, I couldn't generate a response. Please try again."
      }]);
      setDraft("");
    } catch (error) {
      console.warn("Chat request failed", error);
      setMessages((current) => [...current, {
        role: "assistant",
        text: "Sorry, I couldn't get a response just now. Please try again."
      }]);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }

  return (
    <div className={`chat-widget${open ? " is-open" : ""}`} data-open={open} ref={widgetRef}>
      {open ? (
        <section id="portfolio-chat-panel" className="chat-panel" role="dialog" aria-modal="false" aria-labelledby="chat-title">
          <div className="chat-header">
            <span className="chat-header-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M12 3v3M12 18v3M4.2 7.2l2.1 2.1m11.4 5.4 2.1 2.1M3 12h3m12 0h3M4.2 16.8l2.1-2.1m11.4-5.4 2.1-2.1" /><circle cx="12" cy="12" r="4" /></svg>
            </span>
            <span className="chat-header-copy">
              <strong id="chat-title">Ask Deepak AI</strong>
              <span className="chat-status"><i aria-hidden="true" />Online</span>
            </span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
            </button>
          </div>
          <div className="chat-messages" ref={messagesRef} aria-live="polite">
            {messages.map((message, index) => (
              <div className={`chat-message ${message.role}`} key={`${message.role}-${index}`}>
                {message.role === "assistant" ? (
                  <div className="chat-markdown">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {message.text.replace(/<br\s*\/?>/gi, " · ")}
                    </ReactMarkdown>
                  </div>
                ) : message.text}
              </div>
            ))}
            {loading ? (
              <div className="chat-message assistant chat-typing" role="status" aria-label="Assistant is typing">
                <span /><span /><span />
              </div>
            ) : null}
          </div>
          <form className="chat-form" onSubmit={onSubmit}>
            <input
              name="message"
              placeholder="Ask about projects..."
              autoComplete="off"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              disabled={loading}
              aria-label="Message"
            />
            <button type="submit" disabled={loading || !draft.trim()}>
              <span>Send</span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
            </button>
          </form>
        </section>
      ) : null}
      <button
        className="chat-toggle"
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close chat" : "Open chat"}
        aria-expanded={open}
        aria-controls={open ? "portfolio-chat-panel" : undefined}
      >
        <svg className="chat-toggle-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.5 8.5 0 0 1-3.8-.9L4 20l1.2-3.4A7.2 7.2 0 0 1 4 12c0-4.1 3.6-7.5 8-7.5s8 3.1 8 7Z" /><path d="M8 12h.01M12 12h.01M16 12h.01" /></svg>
        <span>Chat</span>
      </button>
    </div>
  );
}
