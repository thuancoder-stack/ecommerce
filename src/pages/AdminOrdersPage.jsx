import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../contexts/AuthProvider";
import {
  collection,
  getDocs,
  updateDoc,
  doc,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "../firebase/firebase.config";
import { Link, useNavigate } from "react-router-dom";

const STATUSES = ["Processing", "Shipping", "Delivered"];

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

    if (user.email !== "admin@gmail.com") {
      alert("⛔ You do not have permission!");
      navigate("/");
    }
  }, [user, navigate]);

  /* ================= LOAD ORDERS ================= */
  useEffect(() => {
    if (!user) return;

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

    fetchOrders();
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
      alert("Update failed!");
      console.error(err);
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

  /* ================= UI ================= */
  if (loading) {
    return (
      <div className="container py-5 text-center">
        <h5>Loading orders...</h5>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold mb-0">
          📦 Orders Management
        </h3>
      </div>

      {/* TOOLS */}
      <div className="row mb-3">
        <div className="col-md-4 mb-2">
          <input
            className="form-control"
            placeholder="🔍 Search by email or order ID"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="col-md-8 text-md-end">
          {["All", ...STATUSES].map((f) => (
            <button
              key={f}
              className={`btn btn-sm me-2 ${
                filter === f
                  ? "btn-warning text-white"
                  : "btn-outline-warning"
              }`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* TABLE */}
      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>#</th>
                <th>Order</th>
                <th>User</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center py-4">
                    No orders found
                  </td>
                </tr>
              )}

              {filteredOrders.map((order, index) => (
                <tr key={order.id}>
                  <td>{index + 1}</td>

                  <td>
                    <Link to={`/orders/${order.id}`}>
                      #{order.id.slice(0, 6)}
                    </Link>
                  </td>

                  <td>{order.userEmail || order.userId}</td>

                  <td>${order.total}</td>

                  <td>
                    <span
                      className={`badge ${
                        order.status === "Delivered"
                          ? "bg-success"
                          : order.status === "Shipping"
                          ? "bg-info"
                          : "bg-warning"
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>

                  <td>{order.date}</td>

                  <td className="text-end">
                    {STATUSES.map((s) => (
                      <button
                        key={s}
                        className="btn btn-sm btn-outline-primary me-1"
                        disabled={
                          updatingId === order.id ||
                          order.status === s ||
                          (order.status === "Delivered" &&
                            s !== "Delivered")
                        }
                        onClick={() =>
                          updateStatus(order, s)
                        }
                      >
                        {updatingId === order.id &&
                        order.status !== s
                          ? "Updating..."
                          : s}
                      </button>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* TIMELINE INFO */}
      <div className="mt-4">
        <h5>🕒 Status Timeline</h5>
        <ul className="list-group">
          {filteredOrders.map((o) => (
            <li
              key={o.id}
              className="list-group-item"
            >
              <strong>
                Order #{o.id.slice(0, 6)}:
              </strong>{" "}
              Processing:{" "}
              {o.statusTimeline?.processing || "—"} | Shipping:{" "}
              {o.statusTimeline?.shipping || "—"} | Delivered:{" "}
              {o.statusTimeline?.delivered || "—"}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default AdminOrdersPage;
