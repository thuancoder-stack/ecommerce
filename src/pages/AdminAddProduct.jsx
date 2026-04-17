import React, { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../firebase/firebase.config";
import { useNavigate } from "react-router-dom";
import AdminAIProduct from "../components/AdminAIProduct";

const categories = [
  "Sneaker nam",
  "Quần nam",
  "Boot nam",
  "Áo thun nam",
  "Túi xách",
  "Mũ nón",
  "Tai nghe",
  "Bình nước",
  "Tất cả",
  "Khác"
];

const AdminAddProduct = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    price: "",
    stock: "",
    category: categories[0],
    description: "",
  });

  const [imageFile, setImageFile] = useState(null);
  const [imageURLInput, setImageURLInput] = useState("");
  const [preview, setPreview] = useState("");

  // Update preview when URL input changes
  React.useEffect(() => {
    if (!imageFile && imageURLInput) {
      setPreview(imageURLInput);
    }
  }, [imageURLInput, imageFile]);

  const [sizes, setSizes] = useState([]);
  const [sizeInput, setSizeInput] = useState("");

  const [colors, setColors] = useState([]);
  const [colorInput, setColorInput] = useState("");

  const handleAddSize = () => {
    if (sizeInput.trim() && !sizes.includes(sizeInput.trim().toUpperCase())) {
      setSizes([...sizes, sizeInput.trim().toUpperCase()]);
      setSizeInput("");
    }
  };

  const handleRemoveSize = (s) => setSizes(sizes.filter(sz => sz !== s));

  const handleAddColor = () => {
    // Capitalize first letter logic or keep as is
    const val = colorInput.trim();
    if (val && !colors.includes(val)) {
      setColors([...colors, val]);
      setColorInput("");
    }
  };

  const handleRemoveColor = (c) => setColors(colors.filter(col => col !== c));

  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleAISelect = (aiDesc) => {
    setForm({ ...form, description: aiDesc });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    try {
      let finalImageURL = preview;

      // ✅ Ưu tiên upload FILE
      if (imageFile) {
        const imgRef = ref(storage, `products/${Date.now()}-${imageFile.name}`);
        await uploadBytes(imgRef, imageFile);
        finalImageURL = await getDownloadURL(imgRef);
      } else if (imageURLInput.trim() !== "") {
        finalImageURL = imageURLInput.trim();
      }

      if (!finalImageURL) {
        alert("❌ Vui lòng cung cấp hình ảnh cho sản phẩm!");
        setSubmitting(false);
        return;
      }

      await addDoc(collection(db, "products"), {
        ...form,
        img: finalImageURL,
        price: Number(form.price),
        stock: Number(form.stock),
        status: "active",
        sizes,
        colors,
        createdAt: serverTimestamp(),
      });

      alert("✅ Đã lưu sản phẩm vào Firebase thành công!");
      navigate("/admin/products");
    } catch (err) {
      alert("Lỗi khi lưu: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-fluid py-5">
      <div className="row g-4">
        {/* LEFT: MAIN FORM */}
        <div className="col-lg-7">
          <div className="card p-4 shadow border-0">
            <h3 className="mb-4 fw-bold text-warning">Thêm Sản Phẩm Mới</h3>

            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-12">
                <label className="form-label fw-bold">Tên sản phẩm</label>
                <input name="name" className="form-control"
                  placeholder="Ví dụ: NIKE Air Max 2024" 
                  value={form.name} onChange={handleChange} required />
              </div>

              {/* IMAGE FILE */}
              <div className="col-12">
                <label className="form-label fw-bold">Tải ảnh lên</label>
                <input
                  type="file"
                  className="form-control"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    setImageFile(file);
                    if (file) {
                      setPreview(URL.createObjectURL(file));
                    }
                  }}
                />
              </div>

              {/* IMAGE URL */}
              <div className="col-12">
                <label className="form-label fw-bold">Hoặc dùng đường link ảnh (URL)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="https://example.com/image.jpg"
                  value={imageURLInput}
                  onChange={(e) => setImageURLInput(e.target.value)}
                />
              </div>

              {/* PREVIEW */}
              {preview && (
                <div className="col-12 text-center mt-3">
                  <p className="fw-bold mb-2">Ảnh Xem Trước</p>
                  <img src={preview} alt="preview" style={{ maxWidth: "200px", borderRadius: "10px", boxShadow: "0 4px 6px rgba(0,0,0,0.1)" }} />
                </div>
              )}

              <div className="col-md-6">
                <label className="form-label fw-bold">Giá tiền (VNĐ)</label>
                <input name="price" type="number" className="form-control"
                  placeholder="0.00" value={form.price} onChange={handleChange} required />
              </div>

              <div className="col-md-6">
                <label className="form-label fw-bold">Số lượng</label>
                <input name="stock" type="number" className="form-control"
                  placeholder="100" value={form.stock} onChange={handleChange} required />
              </div>

              <div className="col-12">
                <label className="form-label fw-bold">Danh mục sản phẩm</label>
                <select name="category" className="form-select"
                  value={form.category} onChange={handleChange}>
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* VARIANTS */}
              <div className="col-md-6">
                <label className="form-label fw-bold">Màu sắc</label>
                <div className="d-flex mb-2">
                  <input className="form-control me-2" placeholder="VD: Đen, Trắng..."
                    value={colorInput} onChange={(e) => setColorInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddColor(); } }}
                  />
                  <button type="button" className="btn btn-outline-secondary" onClick={handleAddColor}>+ Thêm</button>
                </div>
                <div className="d-flex flex-wrap gap-2">
                  {colors.length === 0 && <small className="text-muted">Chưa có màu nào.</small>}
                  {colors.map((c, idx) => (
                    <span key={idx} className="badge bg-light text-dark border p-2">
                      {c} <i className="icofont-close ms-2 text-danger" style={{ cursor: "pointer" }} onClick={() => handleRemoveColor(c)}></i>
                    </span>
                  ))}
                </div>
              </div>

              <div className="col-md-6">
                <label className="form-label fw-bold">Kích cỡ</label>
                <div className="d-flex mb-2">
                  <input className="form-control me-2" placeholder="VD: S, M, XL..."
                    value={sizeInput} onChange={(e) => setSizeInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddSize(); } }}
                  />
                  <button type="button" className="btn btn-outline-secondary" onClick={handleAddSize}>+ Thêm</button>
                </div>
                <div className="d-flex flex-wrap gap-2">
                  {sizes.length === 0 && <small className="text-muted">Chưa có kích cỡ nào.</small>}
                  {sizes.map((s, idx) => (
                    <span key={idx} className="badge bg-light text-dark border p-2">
                      {s} <i className="icofont-close ms-2 text-danger" style={{ cursor: "pointer" }} onClick={() => handleRemoveSize(s)}></i>
                    </span>
                  ))}
                </div>
              </div>

              <div className="col-12">
                <label className="form-label fw-bold">Mô tả sản phẩm</label>
                <textarea 
                  name="description" 
                  className="form-control"
                  rows={6}
                  placeholder="Nhập mô tả sản phẩm tại đây hoặc sử dụng AI bên cạnh..."
                  value={form.description} 
                  onChange={handleChange}
                />
              </div>

              <div className="col-12 mt-4">
                <button 
                  className="btn btn-warning w-100 text-white fw-bold py-2 shadow-sm"
                  disabled={submitting}
                >
                  {submitting ? "ĐANG LƯU..." : "LƯU SẢN PHẨM VÀO FIREBASE"}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* RIGHT: AI TOOL */}
        <div className="col-lg-5">
          <AdminAIProduct onSelect={handleAISelect} />
          <div className="mt-3 alert alert-info small border-0 shadow-sm">
            <strong>💡 Mẹo:</strong> Bạn có thể dùng AI để tạo mô tả chuyên nghiệp, sau đó nhấn nút <strong>"Sử dụng mô tả này"</strong> để hệ thống tự động điền vào form bên cạnh.
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAddProduct;
