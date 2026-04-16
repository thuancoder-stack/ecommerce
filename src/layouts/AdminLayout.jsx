import React from "react";
import { NavLink, Outlet } from "react-router-dom";

const AdminLayout = () => {
  return (
    <div className="container-fluid">
      <div className="row">

        {/* SIDEBAR */}
        <aside className="col-md-3 col-lg-2 bg-light min-vh-100 border-end">
          <div className="p-3">
            <h4 className="fw-bold text-warning">
              ShopCart
              <div className="fs-6 text-muted">Admin Panel</div>
            </h4>

            <ul className="nav flex-column gap-2 mt-4">
              <li>
                <NavLink to="/admin/dashboard" className="nav-link">
                  📊 Dashboard
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/orders" className="nav-link">
                  📦 Orders
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/products" className="nav-link">
                  🛒 Products
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/customers" className="nav-link">
                  👥 Customers
                </NavLink>
              </li>
            </ul>

            <hr />

            <NavLink to="/" className="btn btn-outline-secondary w-100">
              ⬅ Back to Shop
            </NavLink>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="col-md-9 col-lg-10 p-4">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

export default AdminLayout;
