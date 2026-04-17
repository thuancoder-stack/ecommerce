import PublicLayout from "../../layouts/PublicLayout.jsx";
import { ROUTE_SEGMENTS, ROUTES } from "../paths.js";
import PrivateRoute from "../../../features/auth/routes/PrivateRoute.jsx";
import Home from "../../../Home/Home.jsx";
import Blog from "../../../Blog/Blog.jsx";
import SingleBlog from "../../../Blog/SingleBlog.jsx";
import Shop from "../../../shop/Shop.jsx";
import SingleProduct from "../../../shop/SingleProduct.jsx";
import CartPage from "../../../shop/CartPage.jsx";
import About from "../../../about/About.jsx";
import Contact from "../../../contact/Contact.jsx";

const publicRoutes = {
  path: ROUTES.home,
  element: <PublicLayout />,
  children: [
    { index: true, element: <Home /> },
    { path: ROUTE_SEGMENTS.blog, element: <Blog /> },
    { path: ROUTE_SEGMENTS.blogDetail, element: <SingleBlog /> },
    { path: ROUTE_SEGMENTS.shop, element: <Shop /> },
    { path: ROUTE_SEGMENTS.shopDetail, element: <SingleProduct /> },
    {
      path: ROUTE_SEGMENTS.cart,
      element: (
        <PrivateRoute>
          <CartPage />
        </PrivateRoute>
      ),
    },
    { path: ROUTE_SEGMENTS.about, element: <About /> },
    { path: ROUTE_SEGMENTS.contact, element: <Contact /> },
  ],
};

export default publicRoutes;
