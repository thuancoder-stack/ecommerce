import { createContext, useContext, useEffect, useRef, useState } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/firebase.config";
import { AuthContext } from "./AuthProvider";

export const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user, loadingAuth } = useContext(AuthContext);

  const [cartItems, setCartItems] = useState([]);
  const [loadingCart, setLoadingCart] = useState(true);

  // 🔒 khóa để chống add 2 lần
  const isUpdatingRef = useRef(false);

  /* ================= LOAD CART ================= */
  useEffect(() => {
    const loadCart = async () => {
      if (!user || loadingAuth) {
        setCartItems([]);
        setLoadingCart(false);
        return;
      }

      try {
        const ref = doc(db, "carts", user.uid);
        const snap = await getDoc(ref);

        if (snap.exists()) {
          setCartItems(snap.data().items || []);
        } else {
          setCartItems([]);
        }
      } catch (err) {
        console.error("LOAD CART ERROR:", err);
      } finally {
        setLoadingCart(false);
      }
    };

    loadCart();
  }, [user, loadingAuth]);

  /* ================= SAVE CART ================= */
  const saveCart = async (items) => {
    if (!user) return;

    await setDoc(
      doc(db, "carts", user.uid),
      {
        items,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    setCartItems(items);
  };

  /* ================= ADD TO CART (FIX NHÂN ĐÔI) ================= */
  const addToCart = async (product) => {
    if (!user) {
      alert("Please login to add product");
      return;
    }

    // ⛔ chặn double call
    if (isUpdatingRef.current) return;
    isUpdatingRef.current = true;

    try {
      const currentItems = [...cartItems];

      const index = currentItems.findIndex(
        (item) => item.id === product.id
      );

      let updated;

      if (index !== -1) {
        // 🔥 chỉ +1 đúng 1 lần
        updated = currentItems.map((item, i) =>
          i === index
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        updated = [
          ...currentItems,
          { ...product, quantity: 1 },
        ];
      }

      await saveCart(updated);
    } catch (err) {
      console.error("ADD TO CART ERROR:", err);
    } finally {
      // mở khóa sau 300ms
      setTimeout(() => {
        isUpdatingRef.current = false;
      }, 300);
    }
  };

  /* ================= REMOVE ================= */
  const removeFromCart = async (id) => {
    const updated = cartItems.filter((i) => i.id !== id);
    await saveCart(updated);
  };

  /* ================= UPDATE QTY ================= */
  const updateQuantity = async (id, qty) => {
    if (qty < 1) return;

    const updated = cartItems.map((i) =>
      i.id === id ? { ...i, quantity: qty } : i
    );

    await saveCart(updated);
  };

  /* ================= CLEAR ================= */
  const clearCart = async () => {
    await saveCart([]);
  };

  const cartTotal = cartItems.reduce(
    (sum, i) => sum + i.price * i.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        loadingCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
