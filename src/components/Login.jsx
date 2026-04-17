import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { AuthContext } from "../contexts/AuthProvider";
import { auth } from "../firebase/firebase.config";

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const googleProvider = new GoogleAuthProvider();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (event) => {
    event.preventDefault();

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
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="input-box">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          {error && <p className="error-text">{error}</p>}

          <button className="btn-primary" type="submit">
            Log In
          </button>
        </form>

        <button className="btn-google" type="button" onClick={handleGoogleLogin}>
          <img
            src="https://i.pinimg.com/736x/7e/c0/87/7ec08704497ed80cc25e5dd851f7d0a7.jpg"
            alt="google"
          />
          Continue with Google
        </button>

        <p className="auth-footer">
          Don't have an account? <Link to="/sign-up">Create Account</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
