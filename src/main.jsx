import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import "swiper/css";

// bootstrap css
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.min.js";

// fonts and icons
import "./assets/css/icofont.min.css";
import "./assets/css/animate.css";
import "./assets/css/style.min.css";

import { createBrowserRouter, RouterProvider } from "react-router-dom";

// Pages
import Home from "./Home/Home.jsx";
import Blog from "./Blog/Blog.jsx";
import SingleBlog from "./Blog/SingleBlog.jsx";
import Shop from "./shop/Shop.jsx";
import SingleProduct from "./shop/SingleProduct.jsx";
import CartPage from "./shop/CartPage.jsx";
import About from "./about/About.jsx";
import Contact from "./contact/Contact.jsx";
import AdminCustomersPage from "./pages/AdminCustomersPage.jsx";

// Auth
import Login from "./components/Login.jsx";
import Signup from "./components/Signup.jsx";
import Profile from "./components/Profile.jsx";

// Orders
import OrdersPage from "./pages/OrdersPage.jsx";
import OrderDetailPage from "./pages/OrderDetailPage.jsx";

// Admin
import AdminOrdersPage from "./pages/AdminOrdersPage.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminLayout from "./layouts/AdminLayout.jsx";

// Providers
import PrivateRoute from "./PrivateRoute/PrivateRoute.jsx";
import AuthProvider from "./contexts/AuthProvider";
import { CartProvider } from "./contexts/CartContext";
import FixOrders from "./utils/FixOrders.jsx";
import AdminProductsPage from "./pages/AdminProductsPage.jsx";
import AdminAddProduct from "./pages/AdminAddProduct.jsx";
import AdminEditProduct from "./pages/AdminEditProduct.jsx";



// ===================== ROUTER CONFIG ======================
const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/blog", element: <Blog /> },
      { path: "/blog/:id", element: <SingleBlog /> },

      { path: "/shop", element: <Shop /> },
      { path: "/shop/:id", element: <SingleProduct /> },

      {
        path: "/cart-page",
        element: (
          <PrivateRoute>
            <CartPage />
          </PrivateRoute>
        ),
      },

      { path: "/about", element: <About /> },
      { path: "/contact", element: <Contact /> },
    ],
  },

  // AUTH ROUTES
  { path: "/login", element: <Login /> },
  { path: "/sign-up", element: <Signup /> },
  { path: "/profile", element: <Profile /> },

  // USER ORDERS
  {
    path: "/orders",
    element: (
      <PrivateRoute>
        <OrdersPage />
      </PrivateRoute>
    ),
  },
  { path: "/orders/:id", element: <OrderDetailPage /> },

  // ===================== ADMIN ROUTES ======================
  {
  path: "/admin",
  element: (
    <PrivateRoute role="admin">
      <AdminLayout />
    </PrivateRoute>
  ),
  children: [
    {
      path: "dashboard",
      element: <AdminDashboard />,
    },
    {
      path: "orders",
      element: <AdminOrdersPage />,
    },
    {
      path: "products",
      element: <AdminProductsPage />,
    },
    {
      path: "products/add",
      element: <AdminAddProduct />,
    },
    {
      path: "products/edit/:id",
      element: <AdminEditProduct />,
    },
    {
      path: "customers",
      element: <AdminCustomersPage />,
    },
  ],
},

]);


// ===================== RENDER APP ======================
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <CartProvider>
        <RouterProvider router={router} />
      </CartProvider>
    </AuthProvider>
  </React.StrictMode>
);
