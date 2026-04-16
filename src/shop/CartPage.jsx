import React, { useContext, useEffect, useState } from "react";
import PageHeader from "../components/PageHeader";
import { Link } from "react-router-dom";
import delImgUrl from "../assets/images/shop/del.png";
import "../assets/css/custom.css";
import CheckOutPage from "./CheckOutPage";
import { CartContext } from "../contexts/CartContext";
import { AuthContext } from "../contexts/AuthProvider";

// FIREBASE
import { db } from "../firebase/firebase.config";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

const CartPage = () => {
  const { user } = useContext(AuthContext);

  // cart context
  const cartCtx = useContext(CartContext) || {};
  const {
    cartItems = [],
    loadingCart = false,
    removeFromCart = () => {},
    updateQuantity = () => {},
  } = cartCtx;

  // 🔥 INFOSHIP (CHỈ THÊM CÁI CẦN)
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);

  /* ================= LOAD INFOSHIP ================= */
  useEffect(() => {
    if (!user?.uid) return;

    const loadInfoShip = async () => {
      try {
        const ref = doc(db, "checkouts", user.uid);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          setPhone(snap.data().phone || "");
          setAddress(snap.data().address || "");
        }
      } catch (e) {
        console.error("Load infoship error:", e);
      }
    };

    loadInfoShip();
  }, [user]);

  /* ================= SAVE INFOSHIP ================= */
  const handleUpdateAddress = async () => {
    if (!user) return alert("Please login first!");
    if (!phone || !address)
      return alert("Please enter phone number and address!");

    try {
      setSaving(true);
      await setDoc(
        doc(db, "checkouts", user.uid),
        {
          userId: user.uid,
          email: user.email,
          phone,
          address,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      alert("✅ Shipping address updated!");
    } catch (err) {
      console.error(err);
      alert("Update failed!");
    } finally {
      setSaving(false);
    }
  };

  const calculateTotalPrice = (item) =>
    (item?.price || 0) * (item?.quantity || 0);

  const handleIncrease = (itemId) => {
    const item = cartItems.find((i) => i.id === itemId);
    if (item) updateQuantity(itemId, item.quantity + 1);
  };

  const handleDecrease = (itemId) => {
    const item = cartItems.find((i) => i.id === itemId);
    if (item && item.quantity > 1)
      updateQuantity(itemId, item.quantity - 1);
  };

  if (loadingCart) {
    return (
      <div>
        <PageHeader title="Cart Page" curPage="Cart Page" />
        <div className="text-center py-5">Loading cart...</div>
      </div>
    );
  }

  if (!cartItems.length) {
    return (
      <div>
        <PageHeader title="Cart Page" curPage="Cart Page" />
        <div className="text-center py-5">
          Your cart is empty. <Link to="/shop">Go shopping</Link>
        </div>
      </div>
    );
  }

  const cartSubtotal = cartItems.reduce(
    (sum, item) => sum + calculateTotalPrice(item),
    0
  );

  return (
    <div>
      <PageHeader title="Cart Page" curPage="Cart Page" />

      <div className="shop-cart padding-tb">
        <div className="container">
          <div className="section-wrapper">

            {/* ================= CART TABLE (GIỮ NGUYÊN) ================= */}
            <div className="cart-top">
              <table>
                <thead>
                  <tr>
                    <th className="cat-product">Product</th>
                    <th className="cat-price">Price</th>
                    <th className="cat-quantity">Quantity</th>
                    <th className="cat-toprice">Total</th>
                    <th className="cat-edit">Edit</th>
                  </tr>
                </thead>

                <tbody>
                  {cartItems.map((item) => (
                    <tr key={item.id}>
                      <td className="product-item cat-product">
                        <div className="p-thumb">
                          <Link to="/shop">
                            <img src={item.img} alt={item.name} />
                          </Link>
                        </div>
                        <div className="p-content">
                          <Link to="/shop">{item.name}</Link>
                        </div>
                      </td>

                      <td className="cat-price">${item.price}</td>

                      <td className="cat-quantity">
                        <div className="cart-plus-minus">
                          <div
                            className="dec qtybutton"
                            onClick={() => handleDecrease(item.id)}
                          >
                            -
                          </div>
                          <input
                            readOnly
                            type="text"
                            value={item.quantity}
                            className="cart-plus-minus-box"
                          />
                          <div
                            className="inc qtybutton"
                            onClick={() => handleIncrease(item.id)}
                          >
                            +
                          </div>
                        </div>
                      </td>

                      <td className="cat-toprice">
                        ${calculateTotalPrice(item)}
                      </td>

                      <td className="cat-edit">
                        <button
                          className="remove-btn"
                          onClick={() => removeFromCart(item.id)}
                        >
                          <img src={delImgUrl} alt="delete" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ================= CALCULATE SHIPPING (CHỈ SỬA INPUT) ================= */}
            <div className="row mt-5">
              <div className="col-lg-6 col-12">
                <h3>Calculate Shipping</h3>

                <input
                  className="cart-page-input-text w-100"
                  placeholder="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />

                <input
                  className="cart-page-input-text w-100 mt-3"
                  placeholder="Shipping Address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />

                <button
                  className="apply-btn w-100 mt-3"
                  onClick={handleUpdateAddress}
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Update Address"}
                </button>
              </div>

              {/* ================= CART TOTALS (GIỮ NGUYÊN) ================= */}
              <div className="col-lg-6 col-12">
                <div className="cart-overview">
                  <h3>Cart Totals</h3>
                  <ul className="lab-ul">
                    <li>
                      <span>Cart Subtotal</span>
                      <p>${cartSubtotal}</p>
                    </li>
                    <li>
                      <span>Shipping</span>
                      <p>Free Shipping</p>
                    </li>
                    <li>
                      <span>Total</span>
                      <p>${cartSubtotal.toFixed(2)}</p>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* ================= CHECKOUT (GIỮ NGUYÊN) ================= */}
            <form className="cart-checkout">
              <CheckOutPage cartItems={cartItems} cartTotal={cartSubtotal} />
            </form>

          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
