import React, { useState, useContext } from "react";
import { AuthContext } from "../contexts/AuthProvider";
import { useNavigate } from "react-router-dom";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "../firebase/firebase.config";
import "./Auth.css";

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const googleProvider = new GoogleAuthProvider();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    login(email, password)
      .then(() => {
        alert("Login Successful!");
        navigate("/");
      })
      .catch(() => {
        setError("Incorrect email or password.");
      });
  };

  const handleGoogleLogin = () => {
    signInWithPopup(auth, googleProvider)
      .then(() => {
        navigate("/");
      })
      .catch((err) => {
        setError(err.message);
      });
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h2 className="auth-title">Welcome Back</h2>

        <form onSubmit={handleLogin}>
          <div className="input-box">
            <label>Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="input-box">
            <label>Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p className="error-text">{error}</p>}

          <button className="btn-primary" type="submit">
            Log In
          </button>
        </form>

        <button className="btn-google" onClick={handleGoogleLogin}>
          <img
            src="https://i.pinimg.com/736x/7e/c0/87/7ec08704497ed80cc25e5dd851f7d0a7.jpg"
            alt="google"
          />
          Continue with Google
        </button>

        <p className="auth-footer">
          Don’t have an account? <a href="/sign-up">Create Account</a>
        </p>
      </div>
    </div>
  );
};

export default Login;
