import { ROUTE_SEGMENTS, ROUTES } from "../paths.js";
import PrivateRoute from "../../../features/auth/routes/PrivateRoute.jsx";
import AdminLayout from "../../../features/admin/layouts/AdminLayout.jsx";
import AdminDashboard from "../../../pages/AdminDashboard.jsx";
import AdminOrdersPage from "../../../pages/AdminOrdersPage.jsx";
import AdminProductsPage from "../../../pages/AdminProductsPage.jsx";
import AdminAddProduct from "../../../pages/AdminAddProduct.jsx";
import AdminEditProduct from "../../../pages/AdminEditProduct.jsx";
import AdminCustomersPage from "../../../pages/AdminCustomersPage.jsx";

const adminRoutes = [
  {
    path: ROUTES.admin.root,
    element: (
      <PrivateRoute role="admin">
        <AdminLayout />
      </PrivateRoute>
    ),
    children: [
      { path: ROUTE_SEGMENTS.admin.dashboard, element: <AdminDashboard /> },
      { path: ROUTE_SEGMENTS.admin.orders, element: <AdminOrdersPage /> },
      { path: ROUTE_SEGMENTS.admin.products, element: <AdminProductsPage /> },
      { path: ROUTE_SEGMENTS.admin.addProduct, element: <AdminAddProduct /> },
      { path: ROUTE_SEGMENTS.admin.editProduct, element: <AdminEditProduct /> },
      { path: ROUTE_SEGMENTS.admin.customers, element: <AdminCustomersPage /> },
    ],
  },
];

export default adminRoutes;
