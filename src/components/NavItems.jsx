import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/images/logo/logo.png";
import { AuthContext } from "../contexts/AuthProvider";
import { CartContext } from "../contexts/CartContext";

const NavItems = () => {
  const [menuToggle, setMenuToggle] = useState(false);
  const [socialToggle, setSocialToggle] = useState(false);
  const [headerFixed, setHeaderFixed] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const { user, logOut } = useContext(AuthContext);
  const { cartItems } = useContext(CartContext);

  // ⭐ Cart badge count
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // ⭐ FIXED HEADER
  useEffect(() => {
    const handleScroll = () => {
      setHeaderFixed(window.scrollY > 300);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    logOut();
    setDropdownOpen(false);
  };

  return (
    <header className={`header-section style-4 ${headerFixed ? "header-fixed fadeInUp" : ""}`}>
      <div className="header-bottom">
        <div className="container">
          <div className="header-wrapper">

            {/* ===================== LOGO ===================== */}
            <div className="logo-search-acte">
              <div className="logo">
                <Link to="/">
                  <img src={logo} alt="logo" />
                </Link>
              </div>
            </div>

            {/* ===================== MENU AREA ===================== */}
            <div className="menu-area">
              <div className="menu">
                <ul className={`lab-ul ${menuToggle ? "active" : ""}`}>
                  <li><Link to="/">Home</Link></li>
                  <li><Link to="/shop">Shop</Link></li>
                  <li><Link to="/blog">Blog</Link></li>
                  <li><Link to="/about">About</Link></li>
                  <li><Link to="/contact">Contact</Link></li>

                  {/* ⭐ ADMIN — Mobile */}
                  {user?.email === "admin@gmail.com" && (
                    <>
                  
                      <li><Link to="/admin/dashboard" className="text-warning fw-bold">Dashboard</Link></li>
                    </>
                  )}
                </ul>
              </div>

              {/* ===================== CART ICON — chỉ hiện khi login ===================== */}
              {user && (
                <Link to="/cart-page" className="cart-icon-nav">
                  <i className="icofont-cart"></i>
                  {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                </Link>
              )}

              {/* ===================== LOGIN / REGISTER ===================== */}
              {!user && (
                <>
                  <Link to="/sign-up" className="lab-btn me-3 d-none d-md-block">Create Account</Link>
                  <Link to="/login" className="d-none d-md-block">Log in</Link>
                </>
              )}

              {/* ===================== USER DROPDOWN ===================== */}
              {user && (
                <div className="user-menu">
                  <img
                    src={user.photoURL || "https://i.postimg.cc/tg3g0QvZ/avatar-default.png"}
                    className="user-avatar"
                    alt="avatar"
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                  />

                  {dropdownOpen && (
                    <div className="dropdown-menu-user">
                      <p className="username">{user.displayName || "User"}</p>

                      <Link to="/cart-page" onClick={() => setDropdownOpen(false)}>
                        Shopping Cart
                      </Link>

                      <Link to="/profile" onClick={() => setDropdownOpen(false)}>
                        Profile
                      </Link>

                      <Link to="/orders" onClick={() => setDropdownOpen(false)}>
                        Orders
                      </Link>

                      {/* ⭐ ADMIN */}
                      {user.email === "admin@gmail.com" && (
                        <>
                          <Link
                            to="/admin/orders"
                            className="text-warning fw-bold"
                            onClick={() => setDropdownOpen(false)}
                          >
                            Admin Orders
                          </Link>

                          <Link
                            to="/admin/dashboard"
                            className="text-warning fw-bold"
                            onClick={() => setDropdownOpen(false)}
                          >
                            Admin Dashboard
                          </Link>
                        </>
                      )}

                      <button onClick={handleLogout} className="logout-btn">
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ===================== MOBILE MENU BUTTON ===================== */}
              <div
                onClick={() => setMenuToggle(!menuToggle)}
                className={`header-bar d-lg-none ${menuToggle ? "active" : ""}`}
              >
                <span></span><span></span><span></span>
              </div>

              {/* Extra icon */}
              <div
                className="eclipsis-bar d-md-none"
                onClick={() => setSocialToggle(!socialToggle)}
              >
                <i className="icofont-info-square"></i>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ===================== INLINE CSS ===================== */}
      <style>{`
        .cart-icon-nav {
          position: relative;
          margin-right: 20px;
          font-size: 24px;
          color: #222;
        }

        .cart-badge {
          position: absolute;
          top: -8px;
          right: -10px;
          background: #ff4d4d;
          color: white;
          font-size: 11px;
          padding: 2px 6px;
          border-radius: 50%;
        }

        .user-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          cursor: pointer;
        }

        .dropdown-menu-user {
          position: absolute;
          top: 60px;
          right: 10px;
          background: white;
          padding: 12px;
          border-radius: 6px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.15);
          min-width: 160px;
          z-index: 999;
        }

        .dropdown-menu-user a,
        .dropdown-menu-user button {
          display: block;
          padding: 8px 0;
          text-align: left;
          border: none;
          background: none;
          font-size: 15px;
          width: 100%;
          cursor: pointer;
        }

        .dropdown-menu-user .logout-btn {
          color: red;
          font-weight: bold;
        }

        .username {
          font-weight: 600;
          padding-bottom: 8px;
          border-bottom: 1px solid #ddd;
          margin-bottom: 8px;
        }
      `}</style>

    </header>
  );
};

export default NavItems;
