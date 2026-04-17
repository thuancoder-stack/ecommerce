import OrdersPage from "../../../pages/OrdersPage.jsx";
import OrderDetailPage from "../../../pages/OrderDetailPage.jsx";
import PrivateRoute from "../../../features/auth/routes/PrivateRoute.jsx";
import { ROUTES } from "../paths.js";

const orderRoutes = [
  {
    path: ROUTES.orders,
    element: (
      <PrivateRoute>
        <OrdersPage />
      </PrivateRoute>
    ),
  },
  {
    path: ROUTES.orderDetail,
    element: (
      <PrivateRoute>
        <OrderDetailPage />
      </PrivateRoute>
    ),
  },
];

export default orderRoutes;
