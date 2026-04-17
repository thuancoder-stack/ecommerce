import React, { useEffect, useMemo, useRef, useState, useContext } from "react";
import { CartContext } from "../contexts/CartContext";
import { AuthContext } from "../contexts/AuthProvider";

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
    `Chào ${displayName} — Tôi là trợ lý mua sắm AI của bạn.\n\n` +
    `Bạn có thể hỏi tôi những câu như:\n` +
    `• “Sản phẩm nào bán chạy nhất tuần này?”\n` +
    `• “Gợi ý cho tôi các mẫu dưới $500”\n` +
    `• “Tìm quà tặng cho người thích phong cách streetwear”\n` +
    `• “Các mẫu giày tương tự Nike Air”\n\n` +
    `Tôi sẽ hiển thị giá theo đơn vị USD.`,
  ts: nowTime(),
});

const safeJson = async (res) => {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return { text: "Xin lỗi — Tôi nhận được phản hồi không hợp lệ từ máy chủ." };
  }
};

const AIChat = ({ products = [] }) => {
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);

  const displayName =
    user?.displayName || user?.email?.split("@")[0] || "bạn";

  const storageKey = useMemo(() => {
    const id = user?.uid || user?.email || "guest";
    return `ai_chat_history_v3:${id}`; // Force clear old English catch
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
    const typingId = "msg_" + Math.random().toString(36).substr(2, 9);
    append({ role: "ai", text: "", ts: nowTime(), typing: true, id: typingId });

    const payload = {
      message: text,
      currency: "VND",
      // only send minimal product info to AI
      products: products.slice(0, 50).map((p) => ({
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
                text: data.text || "Tôi đã nhận được thông tin, hãy cho tôi biết bạn đang tìm mẫu sản phẩm nào để tôi tư vấn tốt nhất nhé! ✨",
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
          "Tôi không thể kết nối với máy chủ AI. Vui lòng kiểm tra xem server AI đã được bật chưa và thử lại nhé.",
        ts: nowTime(),
        error: true,
      });
      setError("Không thể kết nối máy chủ AI.");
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
    { label: "Bán chạy nhất", text: "Những sản phẩm nào bán chạy nhất tuần này?" },
    { label: "Dưới $500", text: "Gợi ý các sản phẩm có giá dưới $500." },
    { label: "Ý tưởng quà tặng", text: "Gợi ý 5 món quà dưới $200." },
    { label: "Khuyến mãi", text: "Có chương trình khuyến mãi hay sản phẩm nào bán tốt không?" },
  ];

  return (
    <>
      <button
        className="ai-fab"
        onClick={() => setOpen((v) => !v)}
        aria-label="Mở chat AI"
        title="Trợ lý AI VIP"
      >
        <span className="ai-fab-dot" />
        <span className="ai-fab-icon"><i className="icofont-ui-messaging"></i></span>
      </button>

      {open && (
        <div className="ai-panel" role="dialog" aria-label="AI Assistant Chat">
          <div className="ai-header">
            <div className="ai-title">
              <div className="ai-avatar"><i className="icofont-magic"></i></div>
              <div>
                <div className="ai-name">Trợ Lý Premium</div>
                <div className="ai-sub">
                  {sending ? "Đang xử lý..." : "Sẵn sàng phục vụ"}
                </div>
              </div>
            </div>

            <div className="ai-actions">
              <button className="ai-btn text-btn ghost" onClick={clearChat} title="Mở đoạn chat mới">
                Làm mới
              </button>
              <button className="ai-btn" onClick={() => setOpen(false)} title="Đóng">
                <i className="icofont-close-line"></i>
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
                            Thêm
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
              placeholder='Hỏi: "Tìm giày sneaker dưới $150"'
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage();
              }}
            />
            <button
              className="ai-send-btn"
              onClick={() => sendMessage()}
              disabled={sending || !input.trim()}
            >
              {sending ? <i className="icofont-spinner-alt-3 ai-rotate"></i> : <i className="icofont-paper-plane"></i>}
            </button>
          </div>

          {!!error && <div className="ai-error">{error}</div>}
        </div>
      )}
    </>
  );
};

export default AIChat;
