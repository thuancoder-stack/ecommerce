import { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { ROUTES } from "../../../app/router/paths.js";
import { AuthContext } from "../context/AuthProvider.jsx";
import { isAdminUser } from "../utils/isAdminEmail.js";

const PrivateRoute = ({ children, role }) => {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  if (loading) return null;

  if (!user) {
    return <Navigate to={ROUTES.login} state={{ from: location }} replace />;
  }

  if (role === "admin" && !isAdminUser(user)) {
    return <Navigate to={ROUTES.home} replace />;
  }

  return children;
};

export default PrivateRoute;
