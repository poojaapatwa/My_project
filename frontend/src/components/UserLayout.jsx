import React from "react";
import { Outlet, Link, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import UserSidebar from "../pages/UserSidebar";

const UserLayout = () => {
  const reduxUser = useSelector((state) => state.auth?.user);

  const getStoredUser = () => {
    try {
      const raw = localStorage.getItem("user");
      if (!raw || raw === "null" || raw === "undefined") return null;
      const parsed = JSON.parse(raw);
      return parsed && (parsed.userid || parsed.username || parsed.id) ? parsed : null;
    } catch (e) {
      return null;
    }
  };

  const storedUser = getStoredUser();
  const token = localStorage.getItem("token");
  const hasToken = !!(token && token !== "null" && token !== "undefined");
  const currentUser = (reduxUser && (reduxUser.userid || reduxUser.username)) ? reduxUser : storedUser;

  // Route Protection: If not logged in with valid user/token, redirect to login page
  if (!hasToken && !currentUser) {
    return <Navigate to="/login" replace />;
  }

  const firstName = currentUser?.firstname
    ? currentUser.firstname.charAt(0).toUpperCase() + currentUser.firstname.slice(1)
    : "";
  const lastName = currentUser?.lastname
    ? currentUser.lastname.charAt(0).toUpperCase() + currentUser.lastname.slice(1)
    : "";
  const fullName = `${firstName} ${lastName}`.trim() || currentUser?.username || "User";
  const initials = `${firstName[0] || currentUser?.username?.[0] || "U"}${lastName[0] || ""}`.toUpperCase();

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      {/* Dashboard Top Bar */}
      <header className="bg-white border-bottom sticky-top shadow-sm py-2 px-4">
        <div className="d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center gap-3">
            <Link to="/" className="text-decoration-none d-flex align-items-center gap-2">
              <div className="bg-primary text-white rounded-3 p-2 d-flex align-items-center justify-content-center" style={{ width: "38px", height: "38px" }}>
                <i className="bi bi-building fs-5"></i>
              </div>
              <span className="fw-bold fs-5 text-dark m-0">
                Pick<span className="text-primary">My</span>Venue
              </span>
            </Link>
            <span className="text-muted d-none d-md-inline">|</span>
            <span className="badge bg-light text-secondary border fw-normal d-none d-md-inline-block">
              Customer Portal
            </span>
          </div>

          <div className="d-flex align-items-center gap-3">
            {/* User Profile Pill */}
            <Link to="/user/profile" className="d-flex align-items-center gap-2 text-decoration-none text-dark">
              <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-sm" style={{ width: "38px", height: "38px" }}>
                {initials}
              </div>
              <span className="fw-semibold d-none d-md-inline">{fullName}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Layout Body */}
      <div className="d-flex flex-grow-1">
        <UserSidebar />
        <main className="flex-grow-1 p-4 overflow-auto" style={{ maxWidth: "calc(100vw - 270px)" }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default UserLayout;
