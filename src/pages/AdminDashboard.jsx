import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../contexts/AuthProvider";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase.config";
import { Link, useNavigate } from "react-router-dom";

/*
====================================================
 ADMIN DASHBOARD – BOOTSTRAP VERSION
 - No custom CSS
 - Clean layout
 - Many statistics
 - Many tables
 - Production style
====================================================
*/

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  /* ===================== STATES ===================== */
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ===================== AUTH CHECK ===================== */
  useEffect(() => {
    if (!user) return;

    // ❌ chỉ admin
    if (user.email !== "admin@gmail.com") {
      alert("You are not allowed to access admin dashboard!");
      navigate("/");
      return;
    }

    const fetchOrders = async () => {
      try {
        const snap = await getDocs(collection(db, "orders"));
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
  }, [user, navigate]);

  /* ===================== CALCULATIONS ===================== */

  const totalOrders = orders.length;

  const totalRevenue = orders.reduce(
    (sum, order) => sum + (order.total || 0),
    0
  );

  const processingOrders = orders.filter(
    (o) => o.status === "Processing"
  ).length;

  const shippingOrders = orders.filter(
    (o) => o.status === "Shipping"
  ).length;

  const deliveredOrders = orders.filter(
    (o) => o.status === "Delivered"
  ).length;

  const cancelledOrders = orders.filter(
    (o) => o.status === "Cancelled"
  ).length;

  /* ===== TOTAL ITEMS SOLD ===== */
  const totalItemsSold = orders.reduce((acc, order) => {
    if (!order.items) return acc;
    return (
      acc +
      order.items.reduce(
        (sum, item) => sum + (item.quantity || 0),
        0
      )
    );
  }, 0);

  /* ===== UNIQUE CUSTOMERS ===== */
  const totalCustomers = new Set(
    orders.map((o) => o.userEmail || o.userId)
  ).size;

  /* ===== LATEST ORDERS ===== */
  const latestOrders = [...orders]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  /* ===== TOP PRODUCTS ===== */
  const productSales = {};
  orders.forEach((order) => {
    order.items?.forEach((item) => {
      if (!productSales[item.name]) productSales[item.name] = 0;
      productSales[item.name] += item.quantity;
    });
  });

  const topProducts = Object.entries(productSales)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  /* ===== LOADING ===== */
  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-warning" />
        <p className="mt-3">Loading dashboard...</p>
      </div>
    );
  }

  /* ===================== RENDER ===================== */
  return (
    <div className="container-fluid">

      {/* ===================== HEADER ===================== */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold">
          📊 Admin Dashboard
        </h3>
        <span className="badge bg-warning text-dark px-3 py-2">
          Logged in as Admin
        </span>
      </div>

      {/* ===================== STATS CARDS ===================== */}
      <div className="row g-4 mb-4">

        <div className="col-md-3">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h6 className="text-muted">Total Revenue</h6>
              <h3 className="fw-bold text-warning">
                ${totalRevenue.toLocaleString()}
              </h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h6 className="text-muted">Total Orders</h6>
              <h3 className="fw-bold">{totalOrders}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h6 className="text-muted">Items Sold</h6>
              <h3 className="fw-bold">{totalItemsSold}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h6 className="text-muted">Customers</h6>
              <h3 className="fw-bold">{totalCustomers}</h3>
            </div>
          </div>
        </div>

      </div>

      {/* ===================== STATUS BREAKDOWN ===================== */}
      <div className="row g-4 mb-4">

        <div className="col-md-3">
          <div className="alert alert-warning">
            Processing: <strong>{processingOrders}</strong>
          </div>
        </div>

        <div className="col-md-3">
          <div className="alert alert-info">
            Shipping: <strong>{shippingOrders}</strong>
          </div>
        </div>

        <div className="col-md-3">
          <div className="alert alert-success">
            Delivered: <strong>{deliveredOrders}</strong>
          </div>
        </div>

        <div className="col-md-3">
          <div className="alert alert-danger">
            Cancelled: <strong>{cancelledOrders}</strong>
          </div>
        </div>

      </div>

      {/* ===================== LATEST ORDERS ===================== */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-header bg-white fw-bold">
          Latest Orders
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>#</th>
                <th>User</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {latestOrders.map((order, i) => (
                <tr key={order.id}>
                  <td>{i + 1}</td>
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
                  <td>
                    <Link
                      to={`/orders/${order.id}`}
                      className="btn btn-sm btn-outline-primary"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
              {latestOrders.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center py-4">
                    No orders found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ===================== TOP PRODUCTS ===================== */}
      <div className="card shadow-sm border-0">
        <div className="card-header bg-white fw-bold">
          Top Selling Products
        </div>
        <div className="table-responsive">
          <table className="table table-striped mb-0">
            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity Sold</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map(([name, qty]) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>{qty}</td>
                </tr>
              ))}
              {topProducts.length === 0 && (
                <tr>
                  <td colSpan="2" className="text-center py-4">
                    No sales data
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;
