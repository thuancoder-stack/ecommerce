import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../contexts/AuthProvider";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { db } from "../firebase/firebase.config";
import { Link } from "react-router-dom";
import "./Orders.css";

/* ================= HELPER ================= */
const formatPrice = (price) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);

const formatDate = (date) => {
  if (!date) return "N/A";
  return new Date(date).toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
};

const getStatusClass = (status) => {
  switch (status) {
    case "pending":
      return "status pending";
    case "shipped":
      return "status shipped";
    case "completed":
      return "status completed";
    case "cancelled":
      return "status cancelled";
    default:
      return "status";
  }
};

/* ================= COMPONENT ================= */
const OrdersPage = () => {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchOrders = async () => {
      try {
        const q = query(
          collection(db, "orders"),
          where("userId", "==", user.uid)
        );

        const querySnapshot = await getDocs(q);
        const orderList = [];

        querySnapshot.forEach((doc) => {
          orderList.push({ id: doc.id, ...doc.data() });
        });

        // 🔥 sort mới nhất trước
        orderList.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );

        setOrders(orderList);
      } catch (err) {
        console.error("Error fetching orders:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user]);

  /* ================= GUARD ================= */
  if (!user) {
    return (
      <div className="orders-wrapper center">
        <h2>Please log in to view your orders.</h2>
        <Link to="/login" className="btn-primary mt-3">
          Login
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="orders-wrapper center">
        <h2>Loading your orders...</h2>
      </div>
    );
  }

  /* ================= RENDER ================= */
  return (
    <div className="orders-wrapper">
      <h2 className="orders-title">📦 My Orders</h2>

      {orders.length === 0 ? (
        <div className="no-orders">
          <p>You haven’t placed any orders yet.</p>
          <Link to="/shop" className="btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <>
          <div className="orders-list">
            {orders.map((order) => (
              <div className="order-card" key={order.id}>
                {/* ===== HEADER ===== */}
                <div className="order-header">
                  <h3>
                    Order #
                    <Link
                      to={`/orders/${order.id}`}
                      className="order-link"
                    >
                      {order.id.slice(0, 8)}
                    </Link>
                  </h3>

                  <span className={getStatusClass(order.status)}>
                    {order.status || "pending"}
                  </span>
                </div>

                {/* ===== META ===== */}
                <div className="order-meta">
                  <p>
                    <strong>Date:</strong>{" "}
                    {formatDate(order.createdAt || order.date)}
                  </p>
                  <p>
                    <strong>Total:</strong>{" "}
                    {formatPrice(order.total)}
                  </p>
                </div>

                {/* ===== SHIPPING ===== */}
                {order.shippingInfo && (
                  <div className="order-shipping">
                    <p>
                      <strong>Shipping Address:</strong>{" "}
                      {order.shippingInfo.address}
                    </p>
                    <p>
                      <strong>Phone:</strong>{" "}
                      {order.shippingInfo.phone}
                    </p>
                  </div>
                )}

                {/* ===== ITEMS ===== */}
                <div className="order-items">
                  <h4>Items</h4>
                  <ul>
                    {order.items.map((item, index) => (
                      <li key={index}>
                        <span>{item.name}</span>
                        <span>
                          {item.quantity} × {formatPrice(item.price)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* ===== ACTION ===== */}
                <div className="order-actions">
                  <Link
                    to={`/orders/${order.id}`}
                    className="btn-outline"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* ===== THANK YOU ===== */}
          <div className="thankyou-box">
            <h3 className="thank-text">
              🎉 Cảm ơn bạn đã mua hàng tại ShopCart!
            </h3>
            <Link to="/shop" className="thank-btn">
              Tiếp tục mua sắm
            </Link>
          </div>
        </>
      )}
    </div>
  );
};

export default OrdersPage;
