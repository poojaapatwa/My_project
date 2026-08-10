import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { logout } from "../features/auth/authSlice";
import { logoutUser } from "../services/authApi";
import { getAllUsers, getAllVenues, getAllBookings, deleteUser, deleteVenue } from "../services/adminApi";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const reduxUser = useSelector((state) => state.auth?.user);
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const currentUser = reduxUser || storedUser;

  const [activeTab, setActiveTab] = useState("overview");
  const [users, setUsers] = useState([]);
  const [venues, setVenues] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [alertMsg, setAlertMsg] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [userRes, venueRes, bookingRes] = await Promise.all([
        getAllUsers().catch(() => ({ data: [] })),
        getAllVenues().catch(() => ({ data: [] })),
        getAllBookings().catch(() => ({ data: [] })),
      ]);
      setUsers(userRes.data || []);
      setVenues(venueRes.data || []);
      setBookings(bookingRes.data || []);
    } catch (err) {
      console.error("Failed to load admin data:", err);
    } finally {
      setLoading(false);
    }
  };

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

  const handleDeleteUser = async (id) => {
    if (window.confirm("Are you sure you want to delete this user? All associated venues and bookings will also be deleted.")) {
      try {
        await deleteUser(id);
        setUsers((prev) => prev.filter((u) => u.userid !== id));
        setAlertMsg("User deleted successfully.");
        setTimeout(() => setAlertMsg(""), 3000);
      } catch (err) {
        console.error("Failed to delete user:", err);
        alert(err.response?.data?.message || "Failed to delete user.");
      }
    }
  };

  const handleDeleteVenue = async (id) => {
    if (window.confirm("Are you sure you want to delete this venue? All associated bookings and reviews will also be deleted.")) {
      try {
        await deleteVenue(id);
        setVenues((prev) => prev.filter((v) => (v.venueid || v.id) !== id));
        setAlertMsg("Venue deleted successfully.");
        setTimeout(() => setAlertMsg(""), 3000);
      } catch (err) {
        console.error("Failed to delete venue:", err);
        alert(err.response?.data?.message || "Failed to delete venue.");
      }
    }
  };

  const displayName = currentUser?.firstname
    ? `${currentUser.firstname} ${currentUser.lastname || ""}`.trim()
    : currentUser?.username || "Admin";

  const filteredUsers = users.filter(
    (u) =>
      u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.firstname?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredVenues = venues.filter(
    (v) =>
      v.venuename?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.address?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-vh-100 bg-light">
      {/* Header */}
      <header className="bg-white border-bottom sticky-top shadow-sm py-3 px-4">
        <div className="d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center gap-3">
            <Link to="/" className="text-decoration-none d-flex align-items-center gap-2">
              <div className="bg-primary text-white rounded-3 p-2 d-flex align-items-center justify-content-center" style={{ width: "40px", height: "40px" }}>
                <i className="bi bi-shield-lock-fill fs-5"></i>
              </div>
              <span className="fw-bold fs-4 text-dark m-0">
                Pick<span className="text-primary">My</span>Venue
              </span>
            </Link>
            <span className="badge bg-danger-subtle text-danger border border-danger-subtle px-3 py-2 rounded-pill fw-semibold">
              Admin Portal
            </span>
          </div>

          <div className="d-flex align-items-center gap-3">
            <span className="fw-semibold text-dark d-none d-md-inline">Welcome, {displayName}</span>
            <button onClick={handleLogout} className="btn btn-outline-danger rounded-pill px-3 btn-sm fw-semibold">
              <i className="bi bi-box-arrow-right me-1"></i> Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="container py-4">
        {alertMsg && <div className="alert alert-success alert-dismissible fade show rounded-3 mb-4">{alertMsg}</div>}

        {/* Navigation Tabs */}
        <div className="card border-0 shadow-sm rounded-4 mb-4">
          <div className="card-body p-2">
            <ul className="nav nav-pills nav-fill gap-2">
              <li className="nav-item">
                <button
                  className={`nav-link rounded-3 fw-semibold py-2.5 ${activeTab === "overview" ? "active bg-primary text-white" : "text-dark"}`}
                  onClick={() => setActiveTab("overview")}
                >
                  <i className="bi bi-speedometer2 me-2"></i> Overview
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link rounded-3 fw-semibold py-2.5 ${activeTab === "users" ? "active bg-primary text-white" : "text-dark"}`}
                  onClick={() => setActiveTab("users")}
                >
                  <i className="bi bi-people-fill me-2"></i> Manage Users ({users.length})
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link rounded-3 fw-semibold py-2.5 ${activeTab === "venues" ? "active bg-primary text-white" : "text-dark"}`}
                  onClick={() => setActiveTab("venues")}
                >
                  <i className="bi bi-building me-2"></i> Manage Venues ({venues.length})
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link rounded-3 fw-semibold py-2.5 ${activeTab === "bookings" ? "active bg-primary text-white" : "text-dark"}`}
                  onClick={() => setActiveTab("bookings")}
                >
                  <i className="bi bi-calendar-check-fill me-2"></i> Bookings ({bookings.length})
                </button>
              </li>
            </ul>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3 text-muted">Loading Admin Data...</p>
          </div>
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {activeTab === "overview" && (
              <div className="row g-4">
                <div className="col-md-3">
                  <div className="card border-0 shadow-sm rounded-4 p-4 text-center bg-white h-100">
                    <div className="bg-primary-subtle text-primary rounded-circle d-inline-flex p-3 mx-auto mb-3">
                      <i className="bi bi-people-fill fs-2"></i>
                    </div>
                    <h2 className="fw-bold text-dark">{users.length}</h2>
                    <span className="text-muted fw-medium">Total Registered Users</span>
                  </div>
                </div>

                <div className="col-md-3">
                  <div className="card border-0 shadow-sm rounded-4 p-4 text-center bg-white h-100">
                    <div className="bg-success-subtle text-success rounded-circle d-inline-flex p-3 mx-auto mb-3">
                      <i className="bi bi-building fs-2"></i>
                    </div>
                    <h2 className="fw-bold text-dark">{venues.length}</h2>
                    <span className="text-muted fw-medium">Listed Venues</span>
                  </div>
                </div>

                <div className="col-md-3">
                  <div className="card border-0 shadow-sm rounded-4 p-4 text-center bg-white h-100">
                    <div className="bg-warning-subtle text-warning rounded-circle d-inline-flex p-3 mx-auto mb-3">
                      <i className="bi bi-calendar2-check-fill fs-2"></i>
                    </div>
                    <h2 className="fw-bold text-dark">{bookings.length}</h2>
                    <span className="text-muted fw-medium">Total Bookings</span>
                  </div>
                </div>

                <div className="col-md-3">
                  <div className="card border-0 shadow-sm rounded-4 p-4 text-center bg-white h-100">
                    <div className="bg-info-subtle text-info rounded-circle d-inline-flex p-3 mx-auto mb-3">
                      <i className="bi bi-currency-rupee fs-2"></i>
                    </div>
                    <h2 className="fw-bold text-dark">
                      ₹{bookings.reduce((sum, b) => sum + (b.venue?.priceperday || 65000), 0).toLocaleString("en-IN")}
                    </h2>
                    <span className="text-muted fw-medium">Total Gross Value</span>
                  </div>
                </div>

                {/* Quick Info Banner */}
                <div className="col-12 mt-4">
                  <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
                    <h5 className="fw-bold text-dark mb-3">System Health & Controls</h5>
                    <p className="text-muted">
                      As System Administrator, you have full administrative rights to monitor platform users, review venue listings, manage reservations, and maintain platform security according to BRS guidelines.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* USERS TAB */}
            {activeTab === "users" && (
              <div className="card border-0 shadow-sm rounded-4 bg-white">
                <div className="card-header bg-white border-0 p-4 d-flex justify-content-between align-items-center">
                  <h5 className="fw-bold text-dark m-0">Registered Platform Users</h5>
                  <input
                    type="text"
                    className="form-control rounded-pill px-4"
                    style={{ maxWidth: "300px" }}
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="card-body p-0">
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th className="ps-4">ID</th>
                          <th>Username</th>
                          <th>Full Name</th>
                          <th>Email</th>
                          <th>Contact</th>
                          <th>Role</th>
                          <th className="text-end pe-4">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map((u) => (
                          <tr key={u.userid}>
                            <td className="ps-4 fw-bold">{u.userid}</td>
                            <td className="fw-semibold text-primary">{u.username}</td>
                            <td>{u.firstname} {u.lastname}</td>
                            <td>{u.email}</td>
                            <td>{u.contactnumber || "N/A"}</td>
                            <td>
                              <span className={`badge rounded-pill px-3 py-1.5 ${u.roleid === 1 ? "bg-danger-subtle text-danger" : u.roleid === 3 ? "bg-warning-subtle text-warning" : "bg-primary-subtle text-primary"}`}>
                                {u.roleid === 1 ? "Admin" : u.roleid === 3 ? "Vendor" : u.roleid === 4 ? "Service Provider" : "User"}
                              </span>
                            </td>
                            <td className="text-end pe-4">
                              <button
                                onClick={() => handleDeleteUser(u.userid)}
                                className="btn btn-outline-danger btn-sm rounded-circle"
                                title="Delete User"
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* VENUES TAB */}
            {activeTab === "venues" && (
              <div className="card border-0 shadow-sm rounded-4 bg-white">
                <div className="card-header bg-white border-0 p-4 d-flex justify-content-between align-items-center">
                  <h5 className="fw-bold text-dark m-0">Listed Venues Directory</h5>
                  <input
                    type="text"
                    className="form-control rounded-pill px-4"
                    style={{ maxWidth: "300px" }}
                    placeholder="Search venues..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="card-body p-0">
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th className="ps-4">Venue ID</th>
                          <th>Venue Name</th>
                          <th>Address</th>
                          <th>Capacity</th>
                          <th>Price / Day</th>
                          <th>GST No</th>
                          <th className="text-end pe-4">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredVenues.map((v) => {
                          const vId = v.venueid || v.id;
                          return (
                            <tr key={vId}>
                              <td className="ps-4 fw-bold">#{vId}</td>
                              <td className="fw-bold text-dark">{v.venuename}</td>
                              <td className="text-muted">{v.address}</td>
                              <td><span className="badge bg-light text-dark border">{v.capacity} Guests</span></td>
                              <td className="fw-bold text-success">₹{Number(v.priceperday || 0).toLocaleString("en-IN")}</td>
                              <td><small className="text-muted">{v.gstno || "N/A"}</small></td>
                              <td className="text-end pe-4">
                                <button
                                  onClick={() => handleDeleteVenue(vId)}
                                  className="btn btn-outline-danger btn-sm rounded-circle"
                                  title="Delete Venue"
                                >
                                  <i className="bi bi-trash"></i>
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* BOOKINGS TAB */}
            {activeTab === "bookings" && (
              <div className="card border-0 shadow-sm rounded-4 bg-white">
                <div className="card-header bg-white border-0 p-4">
                  <h5 className="fw-bold text-dark m-0">Customer Bookings Overview</h5>
                </div>
                <div className="card-body p-0">
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th className="ps-4">SR No</th>
                          <th>Venue Name</th>
                          <th>Customer Name</th>
                          <th>Booking Date</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.map((b, idx) => {
                          const customer = users.find((u) => u.userid === b.userid);
                          const customerName = customer
                            ? `${customer.firstname || ""} ${customer.lastname || ""}`.trim() || customer.username
                            : b.user?.firstname
                            ? `${b.user.firstname} ${b.user.lastname || ""}`.trim()
                            : `Customer #${b.userid}`;

                          return (
                            <tr key={b.bookingid || idx}>
                              <td className="ps-4 fw-bold">{idx + 1}</td>
                              <td className="fw-semibold text-primary">{b.venue?.venuename || `Venue #${b.venueid}`}</td>
                              <td className="fw-medium text-dark">{customerName}</td>
                              <td>{b.bookingdate || "2026-08-15"}</td>
                              <td>
                                <span className={`badge rounded-pill px-3 py-1.5 ${b.bookingstatus ? "bg-success-subtle text-success" : "bg-danger-subtle text-danger"}`}>
                                  {b.bookingstatus ? "Confirmed" : "Cancelled"}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
