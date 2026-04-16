import React, { useMemo, useState } from "react";
import { aiRecommend } from "../lib/aiApi";

const AIShopRecommend = ({ products = [] }) => {
  const [need, setNeed] = useState("");
  const [result, setResult] = useState("");
  const [picked, setPicked] = useState([]);
  const [loading, setLoading] = useState(false);

  const compactProducts = useMemo(
    () =>
      (products || []).map((p) => ({
        id: p.id,
        name: p.name,
        price: p.price,
        category: p.category,
      })),
    [products]
  );

  const handleSuggest = async () => {
    if (!need.trim()) {
      setResult("❗ Vui lòng nhập nhu cầu.");
      return;
    }

    setLoading(true);
    setResult("");
    setPicked([]);

    try {
      const data = await aiRecommend({ need, products: compactProducts });
      setResult(data?.suggestion || "AI chưa có gợi ý phù hợp.");
      setPicked(Array.isArray(data?.products) ? data.products : []);
    } catch (err) {
      setResult(`❌ Lỗi AI: ${err?.message || "Không kết nối được AI server."}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="widget widget-ai-recommend">
      <h4 className="widget-title">🤖 AI Gợi Ý Sản Phẩm</h4>

      <input
        type="text"
        className="form-control mb-2"
        placeholder="VD: giày đi học, giá rẻ, dễ phối đồ"
        value={need}
        onChange={(e) => setNeed(e.target.value)}
      />

      <button
        className="lab-btn w-100"
        onClick={handleSuggest}
        disabled={loading}
      >
        {loading ? "Đang gợi ý..." : "Gợi ý cho tôi"}
      </button>

      {result && (
        <div
          style={{
            marginTop: 10,
            padding: 10,
            background: "#fafafa",
            borderRadius: 6,
            fontSize: 14,
            whiteSpace: "pre-wrap",
          }}
        >
          {result}

          {picked?.length > 0 && (
            <ul style={{ marginTop: 10, paddingLeft: 18 }}>
              {picked.map((p) => (
                <li key={p.id}>
                  <strong>{p.name}</strong> — ${p.price}
                  {p.reason ? <div style={{ opacity: 0.8 }}>{p.reason}</div> : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default AIShopRecommend;
