import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const isAdmin = user?.is_staff || user?.is_superuser;

  // Only admins can access admin routes.
  if (adminOnly && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  // Admins cannot access customer-only routes.
  if (!adminOnly && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  return children;
}

export default ProtectedRoute;
