import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

// 🔥 FIREBASE
import {
  collection,
  getDocs,
  deleteDoc,
  updateDoc,
  doc,
} from "firebase/firestore";
import { db } from "../firebase/firebase.config";

// 📦 JSON DATA (READ ONLY)
import Data from "../products.json";

const AdminProductsPage = () => {
  /* ================= STATE ================= */
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // UI states
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all"); // all | active | inactive
  const [sortPrice, setSortPrice] = useState(""); // asc | desc

  /* ================= LOAD PRODUCTS ================= */
  const loadProducts = async () => {
    try {
      // 1️⃣ FIREBASE
      const snap = await getDocs(collection(db, "products"));
      const firebaseProducts = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        source: "firebase",
        status: d.data().status || "active",
      }));

      // 2️⃣ JSON (READ ONLY)
      const jsonProducts = Data.map((p, index) => ({
        ...p,
        id: `json-${index}`,
        source: "json",
        status: "active",
      }));

      // 3️⃣ MERGE (Firebase lên trước)
      setProducts([...firebaseProducts, ...jsonProducts]);
    } catch (err) {
      console.error("LOAD PRODUCTS ERROR:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  /* ================= DELETE ================= */
  const handleDelete = async (product) => {
    if (product.source === "json") {
      alert("❌ JSON products are read-only");
      return;
    }

    if (!window.confirm("Delete this product?")) return;

    try {
      await deleteDoc(doc(db, "products", product.id));
      loadProducts();
    } catch (err) {
      console.error("DELETE ERROR:", err);
      alert("Delete failed!");
    }
  };

  /* ================= TOGGLE ACTIVE / INACTIVE ================= */
  const toggleStatus = async (product) => {
    if (product.source === "json") {
      alert("❌ JSON products cannot be hidden");
      return;
    }

    const newStatus =
      product.status === "inactive" ? "active" : "inactive";

    try {
      await updateDoc(doc(db, "products", product.id), {
        status: newStatus,
      });
      loadProducts();
    } catch (err) {
      console.error("TOGGLE STATUS ERROR:", err);
      alert("Update status failed!");
    }
  };

  /* ================= FILTER + SEARCH + SORT ================= */
  const filteredProducts = products
    // 🔍 SEARCH
    .filter((p) =>
      p.name?.toLowerCase().includes(search.toLowerCase())
    )
    // 🎯 STATUS FILTER
    .filter((p) => {
      if (filterStatus === "all") return true;
      return p.status === filterStatus;
    })
    // 💰 SORT PRICE
    .sort((a, b) => {
      if (sortPrice === "asc") return a.price - b.price;
      if (sortPrice === "desc") return b.price - a.price;
      return 0;
    });

  /* ================= RENDER ================= */
  if (loading) {
    return <h4 className="text-center mt-5">Loading products...</h4>;
  }

  return (
    <div className="container-fluid">
      {/* ================= HEADER ================= */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold">🛒 Products Management</h3>

        <Link to="/admin/products/add" className="btn btn-warning text-white">
          + Add Product
        </Link>
      </div>

      {/* ================= TOOLS ================= */}
      <div className="card mb-3 p-3">
        <div className="row g-2">
          <div className="col-md-4">
            <input
              className="form-control"
              placeholder="🔍 Search product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="col-md-3">
            <select
              className="form-select"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="col-md-3">
            <select
              className="form-select"
              value={sortPrice}
              onChange={(e) => setSortPrice(e.target.value)}
            >
              <option value="">Sort by price</option>
              <option value="asc">Price ↑</option>
              <option value="desc">Price ↓</option>
            </select>
          </div>
        </div>
      </div>

      {/* ================= TABLE ================= */}
      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>#</th>
                <th>Image</th>
                <th>Name</th>
                <th>Price</th>
                <th>Category</th>
                <th>Status</th>
                <th>Source</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="8" className="text-center py-4">
                    No products found
                  </td>
                </tr>
              )}

              {filteredProducts.map((p, i) => {
                const isInactive = p.status === "inactive";

                return (
                  <tr
                    key={p.id}
                    style={{
                      opacity: isInactive ? 0.55 : 1,
                      textDecoration: isInactive
                        ? "line-through"
                        : "none",
                    }}
                  >
                    <td>{i + 1}</td>

                    <td>
                      <img
                        src={p.img}
                        alt={p.name}
                        style={{
                          width: 60,
                          height: 60,
                          objectFit: "cover",
                          borderRadius: 8,
                          filter: isInactive
                            ? "grayscale(100%)"
                            : "none",
                        }}
                      />
                    </td>

                    <td className="fw-semibold">{p.name}</td>

                    <td>${p.price}</td>

                    <td>{p.category}</td>

                    <td>
                      <span
                        className={`badge ${
                          isInactive
                            ? "bg-secondary"
                            : "bg-success"
                        }`}
                      >
                        {isInactive ? "Inactive" : "Active"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`badge ${
                          p.source === "firebase"
                            ? "bg-success"
                            : "bg-dark"
                        }`}
                      >
                        {p.source.toUpperCase()}
                      </span>
                    </td>

                    <td className="text-end">
                      {p.source === "firebase" ? (
                        <>
                          {!isInactive && (
                            <Link
                              to={`/admin/products/edit/${p.id}`}
                              className="btn btn-sm btn-warning me-2"
                            >
                              Edit
                            </Link>
                          )}

                          <button
                            className={`btn btn-sm me-2 ${
                              isInactive
                                ? "btn-success"
                                : "btn-secondary"
                            }`}
                            onClick={() => toggleStatus(p)}
                          >
                            {isInactive ? "Show" : "Hide"}
                          </button>

                          <button
                            onClick={() => handleDelete(p)}
                            className="btn btn-sm btn-danger"
                          >
                            Delete
                          </button>
                        </>
                      ) : (
                        <span className="text-muted fst-italic">
                          Read only
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminProductsPage;
