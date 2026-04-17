import { createContext, useContext, useEffect, useRef, useState } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../../firebase/firebase.config.js";
import { AuthContext } from "../../auth/context/AuthProvider.jsx";

export const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  const [cartItems, setCartItems] = useState([]);
  const [loadingCart, setLoadingCart] = useState(true);
  const isUpdatingRef = useRef(false);

  useEffect(() => {
    const loadCart = async () => {
      if (!user || loading) {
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
  }, [user, loading]);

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

  const addToCart = async (product) => {
    if (!user) {
      alert("Please login to add product");
      return;
    }

    if (isUpdatingRef.current) return;
    isUpdatingRef.current = true;

    try {
      const currentItems = [...cartItems];
      // Tạo composite ID để phân biệt các biến thể (size, color)
      const variantKey = `${product.id}-${product.size || 'N/A'}-${product.color || 'N/A'}`;
      
      const index = currentItems.findIndex((item) => {
        const itemVariantKey = `${item.id}-${item.size || 'N/A'}-${item.color || 'N/A'}`;
        return itemVariantKey === variantKey;
      });

      const qtyToAdd = product.quantity || 1;
      const updated =
        index !== -1
          ? currentItems.map((item, itemIndex) =>
              itemIndex === index
                ? { ...item, quantity: item.quantity + qtyToAdd }
                : item
            )
          : [...currentItems, { 
              ...product, 
              quantity: qtyToAdd, 
              cartItemId: `${product.id}-${Date.now()}` 
            }];

      await saveCart(updated);
    } catch (err) {
      console.error("ADD TO CART ERROR:", err);
    } finally {
      setTimeout(() => {
        isUpdatingRef.current = false;
      }, 300);
    }
  };

  const removeFromCart = async (targetId) => {
    const updated = cartItems.filter((item) => (item.cartItemId || item.id) !== targetId);
    await saveCart(updated);
  };

  const updateQuantity = async (targetId, qty) => {
    if (qty < 1) return;

    const updated = cartItems.map((item) =>
      (item.cartItemId || item.id) === targetId ? { ...item, quantity: qty } : item
    );

    await saveCart(updated);
  };

  const clearCart = async () => {
    await saveCart([]);
  };

  const cartTotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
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
