import React from "react";
import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";

const ShopLayout = () => {
  return (
    <>
      <Header />
      <main className="bg-light py-4" style={{ minHeight: "75vh" }}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
};

export default ShopLayout;
