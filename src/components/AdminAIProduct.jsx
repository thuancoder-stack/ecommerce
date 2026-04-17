import React, { useState } from "react";
import { aiWriteProduct } from "../lib/aiApi";

export default function AdminAIProduct({ onSelect }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [tone, setTone] = useState("bán hàng thân thiện");
  const [desc, setDesc] = useState("");
  const [loading, setLoading] = useState(false);

  const gen = async () => {
    if (!name.trim()) return alert("Vui lòng nhập tên sản phẩm");
    setLoading(true);
    setDesc("");

    try {
      const data = await aiWriteProduct({ name, category, price, tone });
      setDesc(data.description || "");
    } catch (err) {
      alert("Lỗi AI: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-3 shadow-sm border-0 bg-light">
      <div className="fw-bold mb-3 d-flex align-items-center gap-2">
        <span style={{ fontSize: '1.2rem' }}>✍️</span> AI Viết Mô Tả Sản Phẩm
      </div>

      <div className="d-grid gap-2">
        <input 
          className="form-control form-control-sm"
          placeholder="Tên sản phẩm" 
          value={name} 
          onChange={(e) => setName(e.target.value)} 
        />
        <div className="row g-2">
          <div className="col-6">
            <input 
              className="form-control form-control-sm"
              placeholder="Danh mục" 
              value={category} 
              onChange={(e) => setCategory(e.target.value)} 
            />
          </div>
          <div className="col-6">
            <input 
              className="form-control form-control-sm"
              placeholder="Giá" 
              value={price} 
              onChange={(e) => setPrice(e.target.value)} 
            />
          </div>
        </div>
        <select 
          className="form-select form-select-sm"
          value={tone} 
          onChange={(e) => setTone(e.target.value)}
        >
          <option value="bán hàng thân thiện">Thân thiện, gần gũi</option>
          <option value="sang trọng, quý phái">Sang trọng, quý phái</option>
          <option value="ngắn gọn, xúc tích">Ngắn gọn, xúc tích</option>
          <option value="hài hước, dí dỏm">Hài hước, dí dỏm</option>
        </select>

        <button 
          className="btn btn-dark btn-sm shadow-sm"
          onClick={gen} 
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" />
              Đang viết...
            </>
          ) : "Tạo mô tả bằng AI"}
        </button>

        {desc && (
          <div className="mt-2 animate__animated animate__fadeIn">
            <textarea 
              className="form-control form-control-sm bg-white"
              rows={6} 
              value={desc} 
              readOnly 
            />
            <button 
              className="btn btn-warning btn-sm w-100 mt-2 text-white fw-bold shadow-sm"
              onClick={() => onSelect?.(desc)}
            >
              ✅ Sử dụng mô tả này
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
