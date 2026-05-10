import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { getToken } from "@/utils/token";

export const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  const loc = useLocation();
  const token = getToken();

  if (loading) {
    return null;
  }

  // Not logged in: no user context and no token
  if (!user || !token) {
    return <Navigate to={`/auth?redirect=${encodeURIComponent(loc.pathname + loc.search)}`} replace />;
  }

  // Check role-based access if specified
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};
