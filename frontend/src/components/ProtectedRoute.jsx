import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

const getRedirectByRole = (roleid) => {
  const role = Number(roleid);
  if (role === 1) return "/admin/dashboard";
  if (role === 3) return "/vendor/dashboard";
  if (role === 4) return "/serviceprovider/dashboard";
  return "/user/dashboard";
};

/**
 * Wraps a route so only authenticated + correct-role users can access it.
 * - If not logged in  → redirects to /login
 * - If wrong role     → redirects to the user's own dashboard
 * @param {number[]} allowedRoles - array of roleids allowed (omit to allow any logged-in user)
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const reduxUser = useSelector((state) => state.auth?.user);

  const storedUser = (() => {
    try {
      const raw = localStorage.getItem("user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const token = localStorage.getItem("token");
  const currentUser = reduxUser || storedUser;
  const isAuthenticated = !!(token && currentUser && (currentUser.userid || currentUser.id));

  // Not logged in at all → go to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Wrong role → redirect to their correct dashboard
  if (allowedRoles && !allowedRoles.includes(Number(currentUser?.roleid))) {
    return <Navigate to={getRedirectByRole(currentUser?.roleid)} replace />;
  }

  return children;
};

export default ProtectedRoute;
