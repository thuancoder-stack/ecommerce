import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

// FIREBASE
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db, storage } from "../firebase/firebase.config";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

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

const AdminEditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // ===== FORM STATE =====
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [status, setStatus] = useState("active");

  const [imageFile, setImageFile] = useState(null);
  const [imageURLInput, setImageURLInput] = useState("");
  const [preview, setPreview] = useState("");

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
    const val = colorInput.trim();
    if (val && !colors.includes(val)) {
      setColors([...colors, val]);
      setColorInput("");
    }
  };

  const handleRemoveColor = (c) => setColors(colors.filter(col => col !== c));

  /* ================= LOAD PRODUCT ================= */
  useEffect(() => {
    const loadProduct = async () => {
      try {
        const productRef = doc(db, "products", id);
        const snap = await getDoc(productRef);

        if (!snap.exists()) {
          alert("❌ Không tìm thấy sản phẩm!");
          navigate("/admin/products");
          return;
        }

        const data = snap.data();

        setName(data.name || "");
        setPrice(data.price || "");
        setStock(data.stock || "");
        setCategory(data.category || categories[0]);
        setStatus(data.status || "active");
        setPreview(data.img || "");
        setImageURLInput(data.img || "");
        setSizes(data.sizes || []);
        setColors(data.colors || []);
      } catch (err) {
        console.error("LOAD PRODUCT ERROR:", err);
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id, navigate]);

  /* ===== PREVIEW THEO URL ===== */
  useEffect(() => {
    if (!imageFile && imageURLInput) {
      setPreview(imageURLInput);
    }
  }, [imageURLInput, imageFile]);

  /* ================= SAVE ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !price) {
      alert("❌ Tên và Giá không được để trống!");
      return;
    }

    try {
      setSaving(true);

      let finalImageURL = preview;

      // ✅ Ưu tiên upload FILE
      if (imageFile) {
        const imgRef = ref(
          storage,
          `products/${Date.now()}-${imageFile.name}`
        );
        await uploadBytes(imgRef, imageFile);
        finalImageURL = await getDownloadURL(imgRef);
      }
      // ✅ Nếu KHÔNG upload file → dùng URL nhập
      else if (imageURLInput.trim() !== "") {
        finalImageURL = imageURLInput.trim();
      }

      await updateDoc(doc(db, "products", id), {
        name: name.trim(),
        price: Number(price),
        stock: Number(stock),
        category,
        status,
        img: finalImageURL,
        sizes,
        colors,
        updatedAt: new Date(),
      });

      alert("✅ Đã cập nhật sản phẩm thành công!");
      navigate("/admin/products");
    } catch (err) {
      console.error("UPDATE ERROR:", err);
      alert("❌ Cập nhật thất bại!");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <h4 className="text-center mt-5">Đang tải thông tin sản phẩm...</h4>;
  }

  return (
    <div className="container py-4">
      <div className="card shadow p-4">
        <h3 className="mb-4">✏️ Sửa Sản Phẩm</h3>

        <form onSubmit={handleSubmit} className="row g-3">
          {/* NAME */}
          <div className="col-md-6">
            <label className="form-label">Tên sản phẩm</label>
            <input
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* CATEGORY */}
          <div className="col-md-6">
            <label className="form-label">Danh mục</label>
            <select
              className="form-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* PRICE */}
          <div className="col-md-4">
            <label className="form-label">Giá tiền (VNĐ)</label>
            <input
              type="number"
              className="form-control"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>

          {/* STOCK */}
          <div className="col-md-4">
            <label className="form-label">Kho hàng</label>
            <input
              type="number"
              className="form-control"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />
          </div>

          {/* STATUS */}
          <div className="col-md-4">
            <label className="form-label">Trạng thái</label>
            <select
              className="form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="active">Đang bán</option>
              <option value="inactive">Đã ẩn</option>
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

          {/* IMAGE FILE */}
          <div className="col-12">
            <label className="form-label">Tải ảnh lên (không bắt buộc)</label>
            <input
              type="file"
              className="form-control"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files[0])}
            />
          </div>

          {/* IMAGE URL */}
          <div className="col-12">
            <label className="form-label">Hoặc dùng đường link ảnh (URL)</label>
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
            <div className="col-12">
              <img
                src={preview}
                alt="preview"
                style={{ width: 120, borderRadius: 8 }}
              />
            </div>
          )}

          {/* BUTTON */}
          <div className="col-12">
            <button
              type="submit"
              className="btn btn-warning text-white px-4"
              disabled={saving}
            >
              {saving ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminEditProduct;
