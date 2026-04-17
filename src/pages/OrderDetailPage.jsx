import React, { useEffect, useState, useContext } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthProvider";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebase.config";
import { ROUTES } from "../app/router/paths.js";
import { isAdminUser } from "../features/auth/utils/isAdminEmail.js";

const OrderDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [order, setOrder] = useState(null);
  const [infoShip, setInfoShip] = useState(null);
  const [loading, setLoading] = useState(true);

  /* ================= FORMAT MONEY ================= */
  const formatMoney = (num) =>
    Number(num || 0).toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
    });

  /* ================= LOAD ORDER + INFOSHIP ================= */
  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        /* ===== LOAD ORDER ===== */
        const orderRef = doc(db, "orders", id);
        const orderSnap = await getDoc(orderRef);

        if (!orderSnap.exists()) {
          alert("Order not found");
          navigate("/orders");
          return;
        }

        const orderData = { id: orderSnap.id, ...orderSnap.data() };
        setOrder(orderData);

        /* ===== LOAD CHECKOUT (INFOSHIP) ===== */
        if (orderData.userId) {
          const checkoutRef = doc(db, "checkouts", orderData.userId);
          const checkoutSnap = await getDoc(checkoutRef);

          if (checkoutSnap.exists()) {
            setInfoShip(checkoutSnap.data());
          }
        }
      } catch (err) {
        console.error("Load order detail error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, user, navigate]);

  /* ================= UPDATE STATUS (ADMIN) ================= */
  const updateStatus = async (newStatus) => {
    if (!order) return;

    try {
      await updateDoc(doc(db, "orders", order.id), {
        status: newStatus,
        [`statusTimeline.${newStatus.toLowerCase()}`]:
          new Date().toLocaleString(),
      });

      alert(`Order updated to ${newStatus}`);
      window.location.reload();
    } catch (err) {
      console.error("Update status error:", err);
      alert("Update failed!");
    }
  };

  /* ================= GUARD ================= */
  if (!user) return <h2 className="od-wrapper">Please log in.</h2>;
  if (loading) return <h2 className="od-wrapper">Loading order...</h2>;
  if (!order) return null;

  const receiverName =
    order.userEmail?.split("@")[0] || "Customer";
  const isAdmin = isAdminUser(user);

  /* ================= UI ================= */
  return (
    <div className="od-wrapper">
      <h2 className="od-title">Order Detail</h2>

      <div className="od-card">
        {/* ================= BASIC INFO ================= */}
        <p><strong>Order ID:</strong> #{order.id.slice(0, 8)}</p>
        <p><strong>Date:</strong> {order.date}</p>
        <p><strong>Payment:</strong> {order.paymentMethod?.toUpperCase()}</p>

        <p>
          <strong>Status:</strong>{" "}
          <span className={`od-status ${order.status?.toLowerCase()}`}>
            {order.status}
          </span>
        </p>

        {/* ================= SHIPPING BILL ================= */}
        <h3 className="od-subtitle">Shipping Information</h3>

        <div className="od-shipping-box">
          <p>
            <strong>Recipient Name:</strong>{" "}
            {receiverName}
          </p>
          <p>
            <strong>Phone:</strong>{" "}
            {infoShip?.phone || "—"}
          </p>
          <p>
            <strong>Address:</strong>{" "}
            {infoShip?.address || "—"}
          </p>
        </div>

        {/* ================= STATUS TIMELINE ================= */}
        <h3 className="od-subtitle">Order Status</h3>

        <div className="timeline">
          <div className={`step ${order.status !== "Placed" ? "active" : ""}`}>
            <span>📦</span>
            <p>Placed</p>
          </div>

          <div className={`step ${order.status !== "Placed" ? "active" : ""}`}>
            <span>⚙️</span>
            <p>Processing</p>
          </div>

          <div
            className={`step ${
              order.status === "Shipping" || order.status === "Delivered"
                ? "active"
                : ""
            }`}
          >
            <span>🚚</span>
            <p>Shipping</p>
          </div>

          <div
            className={`step ${
              order.status === "Delivered" ? "active" : ""
            }`}
          >
            <span>✅</span>
            <p>Delivered</p>
          </div>
        </div>

        {/* ================= ADMIN CONTROLS ================= */}
        {isAdmin && (
          <div className="od-admin-controls">
            <button onClick={() => updateStatus("Processing")}>
              Set Processing
            </button>
            <button onClick={() => updateStatus("Shipping")}>
              Set Shipping
            </button>
            <button onClick={() => updateStatus("Delivered")}>
              Set Delivered
            </button>
          </div>
        )}

        {/* ================= ITEMS ================= */}
        <h3 className="od-subtitle">Items</h3>

        <ul className="od-items">
          {order.items?.map((item, i) => (
            <li key={i}>
              <span>
                {item.name} × {item.quantity}
              </span>
              <span>{formatMoney(item.price)}</span>
            </li>
          ))}
        </ul>

        {/* ================= TOTAL ================= */}
        <h3 className="od-total">
          Total: <span>{formatMoney(order.total)}</span>
        </h3>

        {/* ================= ACTIONS ================= */}
        <div className="od-buttons">
          <Link
            to={isAdmin ? ROUTES.admin.orders : ROUTES.orders}
            className="od-btn yellow"
          >
            ← Back to Orders
          </Link>

          <Link to={ROUTES.shop} className="od-btn outline">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;
