import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  // User must be logged in
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check the user's role
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    const correctDashboard =
      user?.role === "ADMIN" ? "/admin-dashboard" : "/student-dashboard";

    return <Navigate to={correctDashboard} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
