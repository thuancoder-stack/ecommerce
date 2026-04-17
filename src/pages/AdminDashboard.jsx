import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../contexts/AuthProvider";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase.config";
import { Link, useNavigate } from "react-router-dom";
import { ROUTES } from "../app/router/paths.js";
import { isAdminUser } from "../features/auth/utils/isAdminEmail.js";
import { formatVND } from "../utils/currency";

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
    if (!isAdminUser(user)) {
      alert("Bạn không có quyền truy cập trang quản trị!");
      navigate(ROUTES.home);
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
        <p className="mt-3">Đang tải...</p>
      </div>
    );
  }

  /* ===================== RENDER ===================== */
  return (
    <div className="container-fluid">

      {/* ===================== HEADER ===================== */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold">
          📊 Tổng quan Quản trị
        </h3>
        <span className="badge bg-warning text-dark px-3 py-2">
          Đăng nhập với tư cách Quản trị viên
        </span>
      </div>

      {/* ===================== STATS CARDS ===================== */}
      <div className="row g-4 mb-4">

        <div className="col-md-3">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h6 className="text-muted">Tổng doanh thu</h6>
              <h3 className="fw-bold text-warning">
                {formatVND(totalRevenue)}
              </h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h6 className="text-muted">Tổng đơn hàng</h6>
              <h3 className="fw-bold">{totalOrders}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h6 className="text-muted">Sản phẩm đã bán</h6>
              <h3 className="fw-bold">{totalItemsSold}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h6 className="text-muted">Khách hàng</h6>
              <h3 className="fw-bold">{totalCustomers}</h3>
            </div>
          </div>
        </div>

      </div>

      {/* ===================== STATUS BREAKDOWN ===================== */}
      <div className="row g-4 mb-4">

        <div className="col-md-3">
          <div className="alert alert-warning">
            Đang xử lý: <strong>{processingOrders}</strong>
          </div>
        </div>

        <div className="col-md-3">
          <div className="alert alert-info">
            Đang giao: <strong>{shippingOrders}</strong>
          </div>
        </div>

        <div className="col-md-3">
          <div className="alert alert-success">
            Đã giao: <strong>{deliveredOrders}</strong>
          </div>
        </div>

        <div className="col-md-3">
          <div className="alert alert-danger">
            Đã hủy: <strong>{cancelledOrders}</strong>
          </div>
        </div>

      </div>

      {/* ===================== LATEST ORDERS ===================== */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-header bg-white fw-bold">
          Đơn hàng mới nhất
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>#</th>
                <th>Người dùng</th>
                <th>Tổng đơn</th>
                <th>Trạng thái</th>
                <th>Ngày đặt</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {latestOrders.map((order, i) => (
                <tr key={order.id}>
                  <td>{i + 1}</td>
                  <td>{order.userEmail || order.userId}</td>
                  <td>{formatVND(order.total)}</td>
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
                      {order.status === "Processing" ? "Đang xử lý" : order.status === "Shipping" ? "Đang giao" : order.status === "Delivered" ? "Đã giao" : "Đã hủy"}
                    </span>
                  </td>
                  <td>{order.date}</td>
                  <td>
                    <Link
                      to={`/orders/${order.id}`}
                      className="btn btn-sm btn-outline-primary"
                    >
                      Chi tiết
                    </Link>
                  </td>
                </tr>
              ))}
              {latestOrders.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center py-4">
                    Không có đơn hàng nào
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
          Sản phẩm bán chạy nhất
        </div>
        <div className="table-responsive">
          <table className="table table-striped mb-0">
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>Số lượng đã bán</th>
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
                    Không có dữ liệu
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
