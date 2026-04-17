import { createBrowserRouter } from "react-router-dom";
import publicRoutes from "./modules/publicRoutes.jsx";
import authRoutes from "./modules/authRoutes.jsx";
import orderRoutes from "./modules/orderRoutes.jsx";
import adminRoutes from "./modules/adminRoutes.jsx";

const router = createBrowserRouter([
  publicRoutes,
  ...authRoutes,
  ...orderRoutes,
  ...adminRoutes,
]);

export default router;
