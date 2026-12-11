"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const DEFAULT_WELCOME =
  "Hi! Tell me your print size (like 11x14, 8x10, or 18x24) or the outer frame you already own, and I will calculate the exact outer frame size, mat window opening (with 1/4\" overlap), and best archival mat board or cutter for the job.";

const INITIAL_SUGGESTIONS = [
  "What size frame do I need for an 11x14 print with a mat?",
  "Exact mat window opening for an 8x10 photo in a 16x20 frame?",
  "4-ply vs 8-ply cotton rag mat board for a signed watercolor?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("fmp-visitor");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      let vid = localStorage.getItem("fmp_visitor_id");
      if (!vid) {
        vid = `fmp-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("fmp_visitor_id", vid);
      }
      setVisitorId(vid);
    } catch {
      // ignore storage errors
    }

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d?.config?.welcome_message) {
          setMessages([{ role: "assistant", content: d.config.welcome_message }]);
        }
      })
      .catch(() => {});

    const onOpenEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom?.detail?.prompt) {
        setInput(custom.detail.prompt);
      }
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId,
          session_id: sessionId,
          page_url:
            typeof window !== "undefined" ? window.location.href : "https://framematplanner.com/",
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.session_id) setSessionId(data.session_id);
      if (Array.isArray(data?.suggested_options) && data.suggested_options.length > 0) {
        setSuggestions(data.suggested_options);
      }
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            data?.reply ||
            data?.error ||
            "Try entering your print or frame measurements into our live Frame & Mat Simulator at the top of the page for exact outer and window opening math.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Connection hiccup—please try again in a moment or use the live Frame & Mat Simulator at the top of FrameMatPlanner.com.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div
          className="mb-3 flex h-[480px] w-[355px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[#d6cfc2] bg-white shadow-2xl"
          role="dialog"
          aria-label="Frame & Mat Sizing Assistant"
        >
          <div className="flex items-center justify-between bg-[#0b1820] px-4 py-3 text-white">
            <div>
              <p className="font-display text-sm font-bold">Frame &amp; Mat Advisor</p>
              <p className="text-[11px] text-[#34d399]">Archival Math · Online Now</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-lg px-2 py-1 text-xs text-slate-300 hover:bg-white/10 hover:text-white"
            >
              ✕
            </button>
          </div>

          <div
            className="flex-1 space-y-3 overflow-y-auto bg-[#faf8f4] p-3.5 text-xs leading-relaxed"
            data-lenis-prevent
          >
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 whitespace-pre-line ${
                    m.role === "user"
                      ? "bg-[#b45309] text-white"
                      : "border border-[#e2ddd2] bg-white text-[#0f172a] shadow-xs"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="text-[11px] font-medium text-[#64748b]">
                Calculating frame &amp; mat opening specs...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {suggestions.length > 0 && (
            <div className="flex flex-wrap gap-1.5 border-t border-[#ede9df] bg-white px-3 py-2">
              {suggestions.slice(0, 2).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="rounded-full border border-[#d6cfc2] bg-[#faf8f4] px-2.5 py-1 text-[10px] font-semibold text-[#0b1820] hover:border-[#b45309] hover:text-[#b45309]"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex gap-2 border-t border-[#ede9df] bg-white p-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about print size, mat width, or cutters..."
              className="flex-1 rounded-xl border border-[#d6cfc2] bg-[#faf8f4] px-3 py-2 text-xs text-[#0f172a] outline-none focus:border-[#b45309]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-xl bg-[#0b1820] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#b45309] disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        data-magnetic
        className="flex items-center gap-2 rounded-full bg-[#0b1820] px-4 py-3 font-display text-xs font-bold text-white shadow-xl ring-2 ring-[#d97706]/60 transition-transform hover:scale-105"
      >
        <span className="h-2.5 w-2.5 rounded-full bg-[#10b981]" />
        <span>{open ? "Close Framing Chat" : "Ask Framing AI"}</span>
      </button>
    </div>
  );
}
