import { Navigate } from "react-router-dom";

const AdminRoute = ({ children }) => {
  const token = localStorage.getItem("Token");
  const userRole = localStorage.getItem("UserRole") || "user";
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  if (userRole !== "admin") {
    return <Navigate to="/" replace />;
  }
  return children;
};

export default AdminRoute;
