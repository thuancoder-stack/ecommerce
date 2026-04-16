import React, { useContext, useState } from "react";
import { AuthContext } from "../contexts/AuthProvider";
import { useNavigate } from "react-router-dom";
import { GoogleAuthProvider, signInWithPopup, updateProfile } from "firebase/auth";
import { auth } from "../firebase/firebase.config";
import "./Auth.css";

const Signup = () => {
  const { createUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const googleProvider = new GoogleAuthProvider();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [error, setError] = useState("");

  const handleSignup = (e) => {
    e.preventDefault();

    // Kiểm tra dữ liệu
    if (!name || !email || !password || !confirmPass) {
      setError("Please fill all required fields.");
      return;
    }

    if (password !== confirmPass) {
      setError("Passwords do not match.");
      return;
    }

    setError("");

    // Tạo user Firebase
    createUser(email, password)
      .then((result) => {
        // Cập nhật hồ sơ với full name
        updateProfile(result.user, {
          displayName: name,
          photoURL: "" // sau này có avatar thì thêm
        }).then(() => {
          alert("Account Created Successfully!");
          navigate("/login");
        });
      })
      .catch((err) => setError(err.message));
  };

  // GOOGLE SIGNUP
  const handleGoogleSignup = () => {
    signInWithPopup(auth, googleProvider)
      .then(() => {
        navigate("/");
      })
      .catch((err) => setError(err.message));
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h2 className="auth-title">Create Your Account</h2>

        <form onSubmit={handleSignup}>
          {/* Full Name */}
          <div className="input-box">
            <label>Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* Email */}
          <div className="input-box">
            <label>Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Password */}
          <div className="input-box">
            <label>Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {/* Confirm Password */}
          <div className="input-box">
            <label>Confirm Password</label>
            <input
              type="password"
              required
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
            />
          </div>

          {error && <p className="error-text">{error}</p>}

          {/* Create Account Button */}
          <button className="btn-primary" type="submit">
            Create Account
          </button>
        </form>

        {/* GOOGLE SIGN UP BUTTON */}
        <button className="btn-google" onClick={handleGoogleSignup}>
          <img
            src="https://i.pinimg.com/736x/7e/c0/87/7ec08704497ed80cc25e5dd851f7d0a7.jpg"
            alt="google"
          />
          Continue with Google
        </button>

        <p className="auth-footer">
          Already have an account? <a href="/login">Log in</a>
        </p>
      </div>
    </div>
  );
};

export default Signup;
