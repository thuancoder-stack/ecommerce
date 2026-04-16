import React, { useState } from "react";
import { aiWriteProduct } from "../lib/aiApi";

export default function AdminAIProduct() {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [tone, setTone] = useState("bán hàng thân thiện");
  const [desc, setDesc] = useState("");
  const [loading, setLoading] = useState(false);

  const gen = async () => {
    if (!name.trim()) return alert("Nhập tên sản phẩm");
    setLoading(true);
    setDesc("");

    try {
      const data = await aiWriteProduct({ name, category, price, tone });
      setDesc(data.description || "");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ border: "1px solid #ddd", borderRadius: 10, padding: 12 }}>
      <div style={{ fontWeight: 700, marginBottom: 10 }}>✍️ AI viết mô tả sản phẩm (Admin)</div>

      <div style={{ display: "grid", gap: 8 }}>
        <input placeholder="Tên sản phẩm" value={name} onChange={(e) => setName(e.target.value)} />
        <input placeholder="Danh mục" value={category} onChange={(e) => setCategory(e.target.value)} />
        <input placeholder="Giá" value={price} onChange={(e) => setPrice(e.target.value)} />
        <input placeholder="Tone" value={tone} onChange={(e) => setTone(e.target.value)} />
        <button onClick={gen} disabled={loading}>
          {loading ? "Đang viết..." : "Tạo mô tả"}
        </button>

        <textarea rows={8} value={desc} readOnly placeholder="Kết quả mô tả sẽ hiện ở đây..." />
      </div>
    </div>
  );
}
