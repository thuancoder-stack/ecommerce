import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/images/logo/logo.png";
import { ROUTES } from "../app/router/paths.js";
import { AuthContext } from "../contexts/AuthProvider";
import { CartContext } from "../contexts/CartContext";
import { isAdminUser } from "../features/auth/utils/isAdminEmail.js";

const NavItems = () => {
  const [menuToggle, setMenuToggle] = useState(false);
  const [socialToggle, setSocialToggle] = useState(false);
  const [headerFixed, setHeaderFixed] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const { user, logOut } = useContext(AuthContext);
  const { cartItems } = useContext(CartContext);
  const isAdmin = isAdminUser(user);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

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
    <header
      className={`header-section style-4 ${
        headerFixed ? "header-fixed fadeInUp" : ""
      }`}
    >
      <div className="header-bottom">
        <div className="container">
          <div className="header-wrapper">
            <div className="logo-search-acte">
              <div className="logo">
                <Link to={ROUTES.home}>
                  <img src={logo} alt="logo" />
                </Link>
              </div>
            </div>

            <div className="menu-area">
              <div className="menu">
                <ul className={`lab-ul ${menuToggle ? "active" : ""}`}>
                  <li>
                    <Link to={ROUTES.home}>Home</Link>
                  </li>
                  <li>
                    <Link to={ROUTES.shop}>Shop</Link>
                  </li>
                  <li>
                    <Link to={ROUTES.blog}>Blog</Link>
                  </li>
                  <li>
                    <Link to={ROUTES.about}>About</Link>
                  </li>
                  <li>
                    <Link to={ROUTES.contact}>Contact</Link>
                  </li>

                  {isAdmin && (
                    <li>
                      <Link
                        to={ROUTES.admin.dashboard}
                        className="text-warning fw-bold"
                      >
                        Dashboard
                      </Link>
                    </li>
                  )}
                </ul>
              </div>

              {user && (
                <Link to={ROUTES.cart} className="cart-icon-nav">
                  <i className="icofont-cart"></i>
                  {cartCount > 0 && (
                    <span className="cart-badge">{cartCount}</span>
                  )}
                </Link>
              )}

              {!user && (
                <>
                  <Link
                    to={ROUTES.signup}
                    className="lab-btn me-3 d-none d-md-block"
                  >
                    Create Account
                  </Link>
                  <Link to={ROUTES.login} className="d-none d-md-block">
                    Log in
                  </Link>
                </>
              )}

              {user && (
                <div className="user-menu">
                  <img
                    src={
                      user.photoURL ||
                      "https://i.postimg.cc/tg3g0QvZ/avatar-default.png"
                    }
                    className="user-avatar"
                    alt="avatar"
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                  />

                  {dropdownOpen && (
                    <div className="dropdown-menu-user">
                      <p className="username">{user.displayName || "User"}</p>

                      <Link
                        to={ROUTES.cart}
                        onClick={() => setDropdownOpen(false)}
                      >
                        Shopping Cart
                      </Link>

                      <Link
                        to={ROUTES.profile}
                        onClick={() => setDropdownOpen(false)}
                      >
                        Profile
                      </Link>

                      <Link
                        to={ROUTES.orders}
                        onClick={() => setDropdownOpen(false)}
                      >
                        Orders
                      </Link>

                      {isAdmin && (
                        <>
                          <Link
                            to={ROUTES.admin.orders}
                            className="text-warning fw-bold"
                            onClick={() => setDropdownOpen(false)}
                          >
                            Admin Orders
                          </Link>

                          <Link
                            to={ROUTES.admin.dashboard}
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

              <div
                onClick={() => setMenuToggle(!menuToggle)}
                className={`header-bar d-lg-none ${menuToggle ? "active" : ""}`}
              >
                <span></span>
                <span></span>
                <span></span>
              </div>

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
          box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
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
