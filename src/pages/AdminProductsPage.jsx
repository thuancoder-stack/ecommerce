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

// FORMAT
import { formatVND } from "../utils/currency";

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
      // 1️⃣ FIREBASE ONLY
      const snap = await getDocs(collection(db, "products"));
      const firebaseProducts = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        source: "firebase",
        status: d.data().status || "active",
      }));

      setProducts(firebaseProducts);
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
    if (!window.confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) return;

    try {
      await deleteDoc(doc(db, "products", product.id));
      loadProducts();
    } catch (err) {
      console.error("DELETE ERROR:", err);
      alert("Xóa thất bại!");
    }
  };

  /* ================= TOGGLE ACTIVE / INACTIVE ================= */
  const toggleStatus = async (product) => {
    const newStatus = product.status === "inactive" ? "active" : "inactive";

    try {
      await updateDoc(doc(db, "products", product.id), {
        status: newStatus,
      });
      loadProducts();
    } catch (err) {
      console.error("TOGGLE STATUS ERROR:", err);
      alert("Cập nhật trạng thái thất bại!");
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
    return <h4 className="text-center mt-5">Đang tải sản phẩm...</h4>;
  }

  return (
    <div className="container-fluid">
      {/* ================= HEADER ================= */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold">🛒 Quản lý Sản Phẩm</h3>

        <Link to="/admin/products/add" className="btn btn-warning text-white">
          + Thêm Sản Phẩm
        </Link>
      </div>

      {/* ================= TOOLS ================= */}
      <div className="card mb-3 p-3">
        <div className="row g-2">
          <div className="col-md-4">
            <input
              className="form-control"
              placeholder="🔍 Tìm kiếm sản phẩm..."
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
              <option value="all">Tất cả trạng thái</option>
              <option value="active">Đang bán</option>
              <option value="inactive">Đã ẩn</option>
            </select>
          </div>

          <div className="col-md-3">
            <select
              className="form-select"
              value={sortPrice}
              onChange={(e) => setSortPrice(e.target.value)}
            >
              <option value="">Sắp xếp theo giá</option>
              <option value="asc">Giá ↑</option>
              <option value="desc">Giá ↓</option>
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
                <th>Hình ảnh</th>
                <th>Tên sản phẩm</th>
                <th>Giá</th>
                <th>Danh mục</th>
                <th>Trạng thái</th>
                <th className="text-end">Hành động</th>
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

                    <td>{formatVND(Number(p.price))}</td>

                    <td>{p.category}</td>

                    <td>
                      <span
                        className={`badge ${
                          isInactive
                            ? "bg-secondary"
                            : "bg-success"
                        }`}
                      >
                        {isInactive ? "Đã ẩn" : "Đang bán"}
                      </span>
                    </td>

                    <td className="text-end">
                      {!isInactive && (
                        <Link
                          to={`/admin/products/edit/${p.id}`}
                          className="btn btn-sm btn-warning me-2"
                        >
                          Sửa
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
                        {isInactive ? "Hiện" : "Ẩn"}
                      </button>

                      <button
                        onClick={() => handleDelete(p)}
                        className="btn btn-sm btn-danger"
                      >
                        Xóa
                      </button>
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
