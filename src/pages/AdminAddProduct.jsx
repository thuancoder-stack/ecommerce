import React, { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/firebase.config";
import { useNavigate } from "react-router-dom";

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

const AdminAddProduct = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    price: "",
    stock: "",
    category: categories[0],
    img: "",
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    await addDoc(collection(db, "products"), {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      status: "active",
      createdAt: serverTimestamp(),
    });

    alert("✅ Product saved to Firebase");
    navigate("/admin/products");
  };

  return (
    <div className="container py-5">
      <div className="card p-4 shadow">
        <h3>Add Product (Firebase)</h3>

        <form onSubmit={handleSubmit} className="row g-3">
          <input name="name" className="form-control"
            placeholder="Name" onChange={handleChange} />

          <input name="img" className="form-control"
            placeholder="Image URL" onChange={handleChange} />

          <input name="price" type="number"
            className="form-control"
            placeholder="Price" onChange={handleChange} />

          <input name="stock" type="number"
            className="form-control"
            placeholder="Stock" onChange={handleChange} />

          <select name="category" className="form-select"
            onChange={handleChange}>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>

          <button className="btn btn-warning text-white">
            Save Product
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminAddProduct;
