import React, { createContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { auth, db } from "../firebase/firebase.config";
import { doc, getDoc, setDoc } from "firebase/firestore";

export const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {
  const googleProvider = new GoogleAuthProvider();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /* ========== EMAIL SIGNUP ========== */
  const createUser = async (email, password) => {
    const res = await createUserWithEmailAndPassword(auth, email, password);

    await setDoc(doc(db, "users", res.user.uid), {
      email,
      provider: "password",
      isBlocked: false,
      createdAt: new Date().toISOString(),
    });

    return res;
  };

  /* ========== LOGIN ========== */
  const login = (email, password) =>
    signInWithEmailAndPassword(auth, email, password);

  /* ========== GOOGLE LOGIN (CỰC KỲ QUAN TRỌNG) ========== */
  const signUpWithGmail = async () => {
    const res = await signInWithPopup(auth, googleProvider);

    const ref = doc(db, "users", res.user.uid);
    const snap = await getDoc(ref);

    // 🔥 BẮT BUỘC tạo user nếu chưa có
    if (!snap.exists()) {
      await setDoc(ref, {
        email: res.user.email,
        provider: "google",
        isBlocked: false,
        createdAt: new Date().toISOString(),
      });
    }

    return res;
  };

  /* ========== LOGOUT ========== */
  const logOut = async () => {
    await signOut(auth);
    setUser(null);
  };

  /* ========== AUTH STATE ========== */
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      // 🔒 CHECK BLOCK
      const ref = doc(db, "users", currentUser.uid);
      const snap = await getDoc(ref);

      if (snap.exists() && snap.data().isBlocked) {
        alert("🚫 Tài khoản đã bị khóa");
        await signOut(auth);
        setUser(null);
        setLoading(false);
        return;
      }

      setUser(currentUser);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        createUser,
        login,
        signUpWithGmail,
        logOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
