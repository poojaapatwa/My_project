import { NavLink, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../features/auth/authSlice";
import { logoutUser } from "../services/authApi";

const getDashboardRouteByRole = (roleid) => {
  const role = Number(roleid);
  if (role === 1) return "/admin/dashboard";
  if (role === 3) return "/vendor/dashboard";
  if (role === 4) return "/serviceprovider/dashboard";
  return "/user/dashboard";
};

const getRoleLabel = (roleid) => {
  const role = Number(roleid);
  if (role === 1) return "Admin";
  if (role === 3) return "Venue Owner";
  if (role === 4) return "Service Provider";
  return "Customer";
};

function Navbar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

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
  const isLoggedIn = !!(token && currentUser && (currentUser.userid || currentUser.id));

  const displayName = currentUser?.firstname
    ? `${currentUser.firstname} ${currentUser.lastname || ""}`.trim()
    : currentUser?.username || "";

  const handleLogout = async () => {
    try {
      await logoutUser().catch(() => {});
    } finally {
      dispatch(logout());
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      navigate("/");
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm sticky-top py-2">
      <div className="container">
        {/* Logo */}
        <NavLink to="/" className="navbar-brand d-flex align-items-center text-decoration-none">
          <div
            className="bg-white rounded-circle d-flex justify-content-center align-items-center shadow"
            style={{ width: "60px", height: "60px" }}
          >
            <i className="bi bi-building-fill text-primary fs-2"></i>
          </div>
          <div className="ms-3">
            <h3 className="m-0 fw-bold text-white">
              Pick<span className="text-warning">My</span>Venue
            </h3>
            <small className="text-light">Find • Book • Celebrate</small>
          </div>
        </NavLink>

        {/* Mobile Toggle */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Menu */}
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-lg-center">
            <li className="nav-item">
              <NavLink to="/" className={({ isActive }) => `nav-link px-3 fw-semibold ${isActive ? "text-warning" : "text-white"}`}>
                Home
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/about" className={({ isActive }) => `nav-link px-3 fw-semibold ${isActive ? "text-warning" : "text-white"}`}>
                About
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/contact" className={({ isActive }) => `nav-link px-3 fw-semibold ${isActive ? "text-warning" : "text-white"}`}>
                Contact
              </NavLink>
            </li>

            {isLoggedIn ? (
              /* ── LOGGED-IN STATE ── */
              <>
                <li className="nav-item ms-lg-3">
                  <NavLink
                    to={getDashboardRouteByRole(currentUser?.roleid)}
                    className="btn btn-outline-light rounded-pill px-4 me-2 fw-semibold"
                  >
                    <i className="bi bi-grid-fill me-1"></i>
                    My Dashboard
                  </NavLink>
                </li>
                <li className="nav-item mt-2 mt-lg-0 dropdown">
                  <button
                    className="btn btn-warning rounded-pill fw-bold px-3 dropdown-toggle d-flex align-items-center gap-2"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center bg-white text-warning fw-bold"
                      style={{ width: "26px", height: "26px", fontSize: "0.75rem" }}
                    >
                      {(displayName?.[0] || "U").toUpperCase()}
                    </div>
                    <span className="d-none d-lg-inline">{displayName}</span>
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end shadow border-0 rounded-3 mt-2">
                    <li className="px-3 py-2 border-bottom">
                      <p className="fw-bold mb-0 small text-dark">{displayName}</p>
                      <p className="text-muted mb-0" style={{ fontSize: "0.75rem" }}>
                        {getRoleLabel(currentUser?.roleid)}
                      </p>
                    </li>
                    <li>
                      <NavLink
                        to={getDashboardRouteByRole(currentUser?.roleid)}
                        className="dropdown-item py-2"
                      >
                        <i className="bi bi-speedometer2 me-2 text-primary"></i>Dashboard
                      </NavLink>
                    </li>
                    <li><hr className="dropdown-divider my-1" /></li>
                    <li>
                      <button
                        className="dropdown-item py-2 text-danger"
                        onClick={handleLogout}
                      >
                        <i className="bi bi-box-arrow-right me-2"></i>Logout
                      </button>
                    </li>
                  </ul>
                </li>
              </>
            ) : (
              /* ── LOGGED-OUT STATE ── */
              <>
                <li className="nav-item ms-lg-3">
                  <NavLink to="/login" className="btn btn-outline-light rounded-pill px-4 me-2">
                    Login
                  </NavLink>
                </li>
                <li className="nav-item mt-2 mt-lg-0">
                  <NavLink to="/register" className="btn btn-warning rounded-pill fw-bold px-4">
                    Register
                  </NavLink>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
