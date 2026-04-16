import React, { useEffect, useMemo, useRef, useState, useContext } from "react";
import { CartContext } from "../contexts/CartContext";
import { AuthContext } from "../contexts/AuthProvider";
import "./AIChat.css";

const API_BASE = import.meta.env.VITE_AI_API_BASE || "http://localhost:5050";

const formatUSD = (value) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    Number(value || 0)
  );

const nowTime = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const buildHello = (displayName) => ({
  role: "ai",
  text:
    `Hi ${displayName} — I’m your shopping assistant.\n\n` +
    `Ask me things like:\n` +
    `• “Best sellers this week”\n` +
    `• “Recommend under $500”\n` +
    `• “A gift for a friend who likes streetwear”\n` +
    `• “Show me something similar to Nike Air”\n\n` +
    `I’ll always show prices in USD.`,
  ts: nowTime(),
});

const safeJson = async (res) => {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return { text: "Sorry — I received an invalid response from the server." };
  }
};

const AIChat = ({ products = [] }) => {
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);

  const displayName =
    user?.displayName || user?.email?.split("@")[0] || "there";

  const storageKey = useMemo(() => {
    const id = user?.uid || user?.email || "guest";
    return `ai_chat_history_v1:${id}`;
  }, [user?.uid, user?.email]);

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [buildHello(displayName)];
  });

  // persist messages
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(messages));
    } catch {}
  }, [messages, storageKey]);

  // if user changes (login/logout) ensure greeting exists
  useEffect(() => {
    if (!messages?.length) setMessages([buildHello(displayName)]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [displayName]);

  const bottomRef = useRef(null);
  const scrollToBottom = (behavior = "smooth") =>
    bottomRef.current?.scrollIntoView({ behavior });

  useEffect(() => {
    if (open) scrollToBottom("auto");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    scrollToBottom("smooth");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length]);

  const productIndex = useMemo(() => {
    const map = new Map();
    for (const p of products) map.set(String(p.id), p);
    return map;
  }, [products]);

  const append = (msg) => setMessages((prev) => [...prev, msg]);

  const clearChat = () => {
    const fresh = [buildHello(displayName)];
    setMessages(fresh);
    setError("");
    setInput("");
  };

  const sendMessage = async (textOverride) => {
    const text = (textOverride ?? input).trim();
    if (!text || sending) return;

    setError("");
    setInput("");
    setSending(true);

    const userMsg = { role: "user", text, ts: nowTime() };
    append(userMsg);

    // typing indicator
    const typingId = crypto.randomUUID?.() || String(Date.now());
    append({ role: "ai", text: "", ts: nowTime(), typing: true, id: typingId });

    const payload = {
      message: text,
      currency: "USD",
      // only send minimal product info to AI
      products: products.map((p) => ({
        id: String(p.id),
        name: p.name,
        price: Number(p.price),
        category: p.category,
      })),
      // OPTIONAL: pass some chat history (last 8 messages)
      history: messages
        .slice(-8)
        .filter((m) => !m.typing)
        .map((m) => ({ role: m.role === "ai" ? "assistant" : "user", content: m.text })),
    };

    try {
      const res = await fetch(`${API_BASE}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await safeJson(res);

      // replace typing bubble with final answer
      setMessages((prev) =>
        prev.map((m) =>
          m.id === typingId
            ? {
                role: "ai",
                text: data.text || "I’m here — what would you like to shop for?",
                ts: nowTime(),
                products: Array.isArray(data.products) ? data.products : [],
              }
            : m
        )
      );
    } catch (e) {
      // remove typing + show error bubble
      setMessages((prev) => prev.filter((m) => m.id !== typingId));
      append({
        role: "ai",
        text:
          "I couldn’t reach the AI server. Please check that it’s running on the correct port, then try again.",
        ts: nowTime(),
        error: true,
      });
      setError("Cannot connect to AI server.");
    } finally {
      setSending(false);
    }
  };

  const onAddToCart = (aiProduct) => {
    const full = productIndex.get(String(aiProduct.id));
    if (!full) {
      // fallback minimal
      addToCart({
        id: aiProduct.id,
        name: aiProduct.name,
        price: Number(aiProduct.price || 0),
        quantity: 1,
      });
      return;
    }
    addToCart({
      ...full,
      quantity: 1,
    });
  };

  const quick = [
    { label: "Best sellers", text: "Show best sellers this week." },
    { label: "Under $500", text: "Recommend products under $500." },
    { label: "Gift ideas", text: "Suggest 5 gift ideas under $200." },
    { label: "Deals", text: "Any promotions or best value picks?" },
  ];

  return (
    <>
      <button
        className="ai-fab"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open AI chat"
        title="AI Assistant"
      >
        <span className="ai-fab-dot" />
        <span className="ai-fab-icon">✨</span>
      </button>

      {open && (
        <div className="ai-panel" role="dialog" aria-label="AI Assistant Chat">
          <div className="ai-header">
            <div className="ai-title">
              <div className="ai-avatar">AI</div>
              <div>
                <div className="ai-name">Shopping Assistant</div>
                <div className="ai-sub">
                  {sending ? "Typing…" : "Online"} • USD pricing
                </div>
              </div>
            </div>

            <div className="ai-actions">
              <button className="ai-btn ghost" onClick={clearChat} title="Clear">
                Clear
              </button>
              <button className="ai-btn" onClick={() => setOpen(false)} title="Close">
                ✕
              </button>
            </div>
          </div>

          <div className="ai-body">
            {messages.map((m, i) => (
              <div key={m.id || i} className={`ai-row ${m.role}`}>
                <div className="ai-bubble">
                  <div className="ai-text">
                    {m.typing ? (
                      <span className="ai-typing">
                        <span />
                        <span />
                        <span />
                      </span>
                    ) : (
                      m.text
                    )}
                  </div>
                  <div className="ai-meta">{m.ts}</div>

                  {Array.isArray(m.products) && m.products.length > 0 && (
                    <div className="ai-recos">
                      {m.products.map((p) => (
                        <div key={p.id} className="ai-card">
                          <div className="ai-card-left">
                            <div className="ai-card-title">{p.name}</div>
                            <div className="ai-card-price">
                              {formatUSD(p.price)}
                            </div>
                            {!!p.reason && (
                              <div className="ai-card-reason">{p.reason}</div>
                            )}
                          </div>
                          <button
                            className="ai-btn"
                            onClick={() => onAddToCart(p)}
                          >
                            Add
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <div className="ai-quick">
            {quick.map((q) => (
              <button
                key={q.label}
                className="ai-chip"
                disabled={sending}
                onClick={() => sendMessage(q.text)}
              >
                {q.label}
              </button>
            ))}
          </div>

          <div className="ai-input">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Ask: "recommend sneakers under $150"'
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage();
              }}
            />
            <button
              className="ai-btn"
              onClick={() => sendMessage()}
              disabled={sending || !input.trim()}
            >
              {sending ? "…" : "Send"}
            </button>
          </div>

          {!!error && <div className="ai-error">{error}</div>}
        </div>
      )}
    </>
  );
};

export default AIChat;