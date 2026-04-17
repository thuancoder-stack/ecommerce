import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../contexts/AuthProvider";
import {
  collection,
  getDocs,
  updateDoc,
  doc,
  query,
  orderBy,
  deleteDoc
} from "firebase/firestore";
import { db } from "../firebase/firebase.config";
import { Link, useNavigate } from "react-router-dom";
import { ROUTES } from "../app/router/paths.js";
import { isAdminUser } from "../features/auth/utils/isAdminEmail.js";

const STATUSES = ["Processing", "Shipping", "Delivered", "Cancelled"];

const AdminOrdersPage = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  /* ================= ADMIN CHECK ================= */
  useEffect(() => {
    if (!user) return;

    if (!isAdminUser(user)) {
      alert("⛔ Bạn không có quyền truy cập trang này!");
      navigate(ROUTES.home);
    }
  }, [user, navigate]);

  /* ================= LOAD ORDERS ================= */
  const fetchOrders = async () => {
    try {
      const q = query(
        collection(db, "orders"),
        orderBy("date", "desc")
      );
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      setOrders(list);
    } catch (err) {
      console.error("LOAD ORDERS ERROR:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchOrders();
  }, [user]);

  /* ================= UPDATE STATUS ================= */
  const updateStatus = async (order, newStatus) => {
    if (order.status === newStatus) return;

    try {
      setUpdatingId(order.id);

      await updateDoc(doc(db, "orders", order.id), {
        status: newStatus,
        [`statusTimeline.${newStatus.toLowerCase()}`]:
          new Date().toLocaleString(),
      });

      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id
            ? {
                ...o,
                status: newStatus,
                statusTimeline: {
                  ...o.statusTimeline,
                  [newStatus.toLowerCase()]:
                    new Date().toLocaleString(),
                },
              }
            : o
        )
      );
    } catch (err) {
      alert("Cập nhật trạng thái thất bại!");
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  /* ================= DELETE ORDER ================= */
  const deleteOrder = async (id) => {
    if (!window.confirm("❗ Bạn có chắc chắn muốn XÓA vĩnh viễn đơn hàng này không?")) {
      return;
    }

    try {
      setUpdatingId(id);
      await deleteDoc(doc(db, "orders", id));
      
      setOrders((prev) => prev.filter((o) => o.id !== id));
      alert("✅ Đã xóa đơn hàng thành công!");
    } catch (err) {
      alert("❌ Xóa thất bại: " + (err.code || err.message));
      console.error("DELETE ERROR:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  /* ================= FILTER + SEARCH ================= */
  const filteredOrders = orders
    .filter((o) =>
      filter === "All" ? true : o.status === filter
    )
    .filter((o) => {
      const keyword = search.toLowerCase();
      return (
        o.userEmail?.toLowerCase().includes(keyword) ||
        o.id.toLowerCase().includes(keyword)
      );
    });

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-warning" role="status"></div>
        <h5 className="mt-3">Đang tải danh sách đơn hàng...</h5>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold mb-0">
          📦 Quản Lý Đơn Hàng
        </h3>
      </div>

      {/* TOOLS */}
      <div className="row mb-3">
        <div className="col-md-4 mb-2">
          <input
            className="form-control shadow-sm"
            placeholder="🔍 Tìm theo email hoặc mã đơn hàng"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="col-md-8 text-md-end">
          {["All", ...STATUSES].map((f) => (
            <button
              key={f}
              className={`btn btn-sm me-2 shadow-sm ${
                filter === f
                  ? "btn-warning text-white"
                  : "btn-outline-warning"
              }`}
              onClick={() => setFilter(f)}
            >
              {f === "All" ? "Tất cả" : 
               f === "Processing" ? "Đang xử lý" :
               f === "Shipping" ? "Đang giao" :
               f === "Delivered" ? "Đã giao" : "Đã hủy"}
            </button>
          ))}
        </div>
      </div>

      {/* TABLE */}
      <div className="card shadow border-0 overflow-hidden">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>#</th>
                <th>Đơn hàng</th>
                <th>Người mua</th>
                <th>Tổng cộng</th>
                <th>Trạng thái</th>
                <th>Ngày đặt</th>
                <th className="text-end">Hành động</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center py-4 text-muted">
                    Không tìm thấy đơn hàng nào.
                  </td>
                </tr>
              )}

              {filteredOrders.map((order, index) => (
                <tr key={order.id}>
                  <td>{index + 1}</td>

                  <td>
                    <Link to={`/admin/orders/${order.id}`} className="text-decoration-none fw-bold">
                      #{order.id.slice(0, 6)}
                    </Link>
                  </td>

                  <td>
                    <div className="small fw-bold">{order.userName || "Khách"}</div>
                    <div className="text-muted small">{order.userEmail || order.userId}</div>
                  </td>

                  <td className="fw-bold text-dark">${order.total}</td>

                  <td>
                    <span
                      className={`badge rounded-pill ${
                        order.status === "Delivered"
                          ? "bg-success"
                          : order.status === "Cancelled"
                          ? "bg-danger"
                          : order.status === "Shipping"
                          ? "bg-info text-dark"
                          : "bg-warning text-dark"
                      }`}
                    >
                      {order.status === "Processing" ? "Đang xử lý" : 
                       order.status === "Shipping" ? "Đang giao" : 
                       order.status === "Delivered" ? "Đã giao" : "Đã hủy"}
                    </span>
                  </td>

                  <td className="small">{order.date}</td>

                  <td className="text-end">
                    <div className="btn-group">
                      {order.status !== "Delivered" && order.status !== "Cancelled" && (
                        <>
                          <button
                            className="btn btn-sm btn-outline-primary"
                            disabled={updatingId === order.id}
                            onClick={() => updateStatus(order, order.status === "Processing" ? "Shipping" : "Delivered")}
                          >
                            {order.status === "Processing" ? "Giao hàng" : "Hoàn tất"}
                          </button>
                          
                          <button
                            className="btn btn-sm btn-outline-secondary"
                            disabled={updatingId === order.id}
                            onClick={() => updateStatus(order, "Cancelled")}
                          >
                            Hủy
                          </button>
                        </>
                      )}

                      <button
                        className="btn btn-sm btn-outline-danger ms-1"
                        disabled={updatingId === order.id}
                        onClick={() => deleteOrder(order.id)}
                      >
                        {updatingId === order.id ? (
                          <span className="spinner-border spinner-border-sm"></span>
                        ) : (
                          <i className="icofont-trash"></i>
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* TIMELINE INFO */}
      <div className="mt-4 card p-3 shadow-sm border-0">
        <h5 className="fw-bold mb-3"><i className="icofont-history"></i> Lịch sử trạng thái (Gần đây)</h5>
        <div className="small">
          {filteredOrders.slice(0, 5).map((o) => (
            <div key={o.id} className="mb-2 p-2 border-bottom">
              <strong>#{o.id.slice(0, 6)}:</strong> 
              <span className="ms-2">Xác nhận: {o.statusTimeline?.processing || "—"}</span>
              <span className="ms-2">| Giao: {o.statusTimeline?.shipping || "—"}</span>
              <span className="ms-2">| Hoàn tất: {o.statusTimeline?.delivered || "—"}</span>
              <span className="ms-2 text-danger">| Hủy: {o.statusTimeline?.cancelled || "—"}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminOrdersPage;
