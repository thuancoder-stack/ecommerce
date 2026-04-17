import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ROUTES } from "../app/router/paths.js";

const AdminSidebar = () => {
  const { pathname } = useLocation();

  const menu = [
    {
      path: ROUTES.admin.dashboard,
      label: "Dashboard",
      icon: "icofont-dashboard",
    },
    {
      path: ROUTES.admin.orders,
      label: "Orders",
      icon: "icofont-box",
    },
    {
      path: ROUTES.admin.products,
      label: "Products",
      icon: "icofont-ui-folder",
    },
    {
      path: ROUTES.admin.customers,
      label: "Customers",
      icon: "icofont-users",
    },
  ];

  return (
    <div className="card border-0 shadow-sm rounded-4">
      <div className="card-body">
        <div className="text-center mb-4">
          <h4 className="fw-bold text-warning mb-0">ShopCart</h4>
          <small className="text-muted">Admin Panel</small>
        </div>

        <ul className="nav nav-pills flex-column gap-2 fs-6">
          {menu.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`nav-link d-flex align-items-center gap-3 px-3 py-2 rounded-3 ${
                  pathname.startsWith(item.path)
                    ? "active bg-warning text-dark fw-bold"
                    : "text-dark"
                }`}
              >
                <i className={`${item.icon} fs-4`} />
                {item.label}
              </Link>
            </li>
          ))}

          <hr />

          <Link to={ROUTES.home} className="nav-link text-dark px-3">
            <i className="icofont-home me-2 fs-5" />
            Back to Shop
          </Link>
        </ul>
      </div>
    </div>
  );
};

export default AdminSidebar;
