import { Outlet } from "react-router-dom";
import NavItems from "../../components/NavItems.jsx";
import Footer from "../../components/Footer.jsx";

export default function PublicLayout() {
  return (
    <>
      <NavItems />
      <main className="min-vh-100">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
