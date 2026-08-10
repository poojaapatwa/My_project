import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/auth/authSlice";
import { logoutUser } from "../services/authApi";

const UserSidebar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const reduxUser = useSelector((state) => state.auth.user);
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const currentUser = reduxUser || storedUser;

  const firstName = currentUser?.firstname
    ? currentUser.firstname.charAt(0).toUpperCase() + currentUser.firstname.slice(1)
    : "";
  const lastName = currentUser?.lastname
    ? currentUser.lastname.charAt(0).toUpperCase() + currentUser.lastname.slice(1)
    : "";
  const fullName = `${firstName} ${lastName}`.trim() || currentUser?.username || "User";
  const initials = `${firstName[0] || currentUser?.username?.[0] || "U"}${lastName[0] || ""}`.toUpperCase();

  const handleLogout = async () => {
    try {
      await logoutUser().catch(() => {});
    } finally {
      dispatch(logout());
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/login");
    }
  };

  const navItems = [
    { path: "/user/dashboard", label: "Dashboard", icon: "bi-speedometer2" },
    { path: "/user/booknewvenue", label: "Book new venue", icon: "bi-building-add" },
    { path: "/user/profile", label: "My Profile", icon: "bi-person-circle" },
    { path: "/user/bookings", label: "My Bookings", icon: "bi-calendar-check" },
  ];

  return (
    <aside className="user-sidebar p-3 d-flex flex-column justify-content-between shadow-sm">
      <div>
        {/* User Sidebar Header */}
        <div className="p-3 mb-3 bg-light rounded-3 d-flex align-items-center gap-3">
          <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold" style={{ width: "42px", height: "42px" }}>
            {initials}
          </div>
          <div>
            <h6 className="m-0 fw-bold text-dark">{fullName}</h6>
            <span className="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill small">
              User Portal
            </span>
          </div>
        </div>

        <div className="px-2 mb-2 text-uppercase text-muted fw-bold" style={{ fontSize: "0.75rem", letterSpacing: "0.05em" }}>
          Menu
        </div>

        {/* Navigation Links */}
        <nav className="nav flex-column">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <i className={`bi ${item.icon} fs-5`}></i>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Logout Action */}
      <div className="pt-3 border-top">
        <button
          onClick={handleLogout}
          className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2 rounded-3 py-2 fw-semibold"
        >
          <i className="bi bi-box-arrow-right fs-5"></i>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default UserSidebar;