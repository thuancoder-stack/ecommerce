import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

// FIREBASE
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db, storage } from "../firebase/firebase.config";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

const categories = [
  "Men's Sneaker",
  "Men's Pants",
  "Men's Boot",
  "Men's Tee",
  "Bag",
  "Cap",
  "Earphones",
  "Bottle",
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

  /* ================= LOAD PRODUCT ================= */
  useEffect(() => {
    const loadProduct = async () => {
      try {
        const productRef = doc(db, "products", id);
        const snap = await getDoc(productRef);

        if (!snap.exists()) {
          alert("❌ Product not found!");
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
      alert("❌ Name & Price are required!");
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
        updatedAt: new Date(),
      });

      alert("✅ Product updated successfully!");
      navigate("/admin/products");
    } catch (err) {
      console.error("UPDATE ERROR:", err);
      alert("❌ Update failed!");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <h4 className="text-center mt-5">Loading product...</h4>;
  }

  return (
    <div className="container py-4">
      <div className="card shadow p-4">
        <h3 className="mb-4">✏️ Edit Product</h3>

        <form onSubmit={handleSubmit} className="row g-3">
          {/* NAME */}
          <div className="col-md-6">
            <label className="form-label">Product Name</label>
            <input
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* CATEGORY */}
          <div className="col-md-6">
            <label className="form-label">Category</label>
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
            <label className="form-label">Price ($)</label>
            <input
              type="number"
              className="form-control"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>

          {/* STOCK */}
          <div className="col-md-4">
            <label className="form-label">Stock</label>
            <input
              type="number"
              className="form-control"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />
          </div>

          {/* STATUS */}
          <div className="col-md-4">
            <label className="form-label">Status</label>
            <select
              className="form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* IMAGE FILE */}
          <div className="col-12">
            <label className="form-label">Upload Image (optional)</label>
            <input
              type="file"
              className="form-control"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files[0])}
            />
          </div>

          {/* IMAGE URL */}
          <div className="col-12">
            <label className="form-label">Or Image URL</label>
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
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminEditProduct;
