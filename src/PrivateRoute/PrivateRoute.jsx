import { Navigate, useLocation } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../contexts/AuthProvider";

const PrivateRoute = ({ children, role }) => {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  // ⏳ Đợi Firebase check login
  if (loading) return null;

  // ❌ Chưa login → đá về login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // ❌ Có role nhưng không phải admin
  if (role === "admin" && user.email !== "admin@gmail.com") {
    return <Navigate to="/" replace />;
  }

  // ✅ OK
  return children;
};

export default PrivateRoute;
