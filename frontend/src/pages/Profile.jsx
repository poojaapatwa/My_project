import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/auth/authSlice";
import { getUserProfile, updateUserProfile } from "../services/userApi";
import { deleteUser } from "../services/adminApi";

const roleLabel = (roleid) => {
  const r = Number(roleid);
  if (r === 1) return "System Administrator";
  if (r === 3) return "Venue Owner";
  if (r === 4) return "Service Provider";
  return "Customer / User";
};

const Profile = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const reduxUser = useSelector((state) => state.auth?.user);
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const currentUser = reduxUser || storedUser;

  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [formData, setFormData] = useState({
    username: "",
    firstname: "",
    lastname: "",
    email: "",
    contactnumber: "",
    roleid: currentUser?.roleid || 2,
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const getUserId = () => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) {
        const parsed = JSON.parse(stored);
        return parsed.userid || parsed.id;
      }
    } catch (e) {}
    return currentUser?.userid || currentUser?.id;
  };

  const loadProfile = async () => {
    try {
      setLoading(true);
      const stored = JSON.parse(localStorage.getItem("user") || "{}");
      const userId = stored.userid || stored.id;
      let data = stored;
      try {
        if (userId) {
          const res = await getUserProfile(userId);
          if (res && res.data) data = res.data;
        }
      } catch (e) {
        console.warn("Using cached user data", e);
      }
      setUser(data);
      setFormData({
        username: data.username || "",
        firstname: data.firstname || "",
        lastname: data.lastname || "",
        email: data.email || "",
        contactnumber: data.contactnumber || "",
        roleid: data.roleid || currentUser?.roleid || 2,
      });
    } catch (err) {
      console.error("Error loading profile", err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "contactnumber") {
      setFormData({ ...formData, contactnumber: value.replace(/\D/g, "").slice(0, 10) });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^\d{10}$/.test(formData.contactnumber.trim())) {
      setMessage({ type: "danger", text: "Contact number must be exactly 10 digits!" });
      return;
    }
    try {
      setSaving(true);
      const userId = getUserId();
      const res = await updateUserProfile(userId, formData);
      const updatedUser = res.data || { ...user, ...formData };
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setMessage({ type: "success", text: "Profile updated successfully!" });
      setIsEditing(false);
    } catch (err) {
      console.error("Failed to update profile", err);
      setMessage({ type: "danger", text: "Failed to update profile. Please try again." });
    } finally {
      setSaving(false);
      setTimeout(() => setMessage({ type: "", text: "" }), 4000);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      setDeleting(true);
      const userId = getUserId();
      await deleteUser(userId);
      dispatch(logout());
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      navigate("/");
    } catch (err) {
      console.error("Failed to delete account", err);
      setMessage({ type: "danger", text: "Failed to delete account. Please try again." });
      setShowDeleteConfirm(false);
      setDeleting(false);
      setTimeout(() => setMessage({ type: "", text: "" }), 4000);
    }
  };

  const avatarInitials = user
    ? `${user.firstname?.[0] || ""}${user.lastname?.[0] || ""}`.toUpperCase() ||
      user.username?.[0]?.toUpperCase() || "U"
    : "U";

  return (
    <div className="container-fluid p-0">
      {/* Page Header */}
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h3 className="fw-bold text-dark m-0">My Profile</h3>
          <p className="text-muted small mb-0">View and manage your account information</p>
        </div>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="btn btn-primary rounded-pill px-4 fw-semibold"
          >
            <i className="bi bi-pencil-square me-2"></i>Edit Profile
          </button>
        )}
      </div>

      {/* Alert Banner */}
      {message.text && (
        <div className={`alert alert-${message.type} alert-dismissible fade show rounded-3 shadow-sm mb-4`} role="alert">
          <i className={`bi ${message.type === "success" ? "bi-check-circle-fill" : "bi-exclamation-triangle-fill"} me-2`}></i>
          {message.text}
          <button type="button" className="btn-close" onClick={() => setMessage({ type: "", text: "" })}></button>
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-muted mt-3">Loading your profile...</p>
        </div>
      ) : isEditing ? (
        /* ───── EDIT MODE ───── */
        <div className="card border-0 shadow-sm rounded-4 p-4">
          <h5 className="fw-bold mb-4 text-dark border-bottom pb-3">
            <i className="bi bi-person-gear text-primary me-2"></i>Update Profile Information
          </h5>
          <form onSubmit={handleSubmit} noValidate>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold">First Name</label>
                <input
                  type="text"
                  name="firstname"
                  className="form-control rounded-3"
                  value={formData.firstname}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Last Name</label>
                <input
                  type="text"
                  name="lastname"
                  className="form-control rounded-3"
                  value={formData.lastname}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Username</label>
                <input
                  type="text"
                  name="username"
                  className="form-control rounded-3"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Email Address</label>
                <input
                  type="email"
                  name="email"
                  className="form-control rounded-3"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Contact Number</label>
                <input
                  type="tel"
                  name="contactnumber"
                  className="form-control rounded-3"
                  placeholder="10 digit mobile number"
                  maxLength={10}
                  value={formData.contactnumber}
                  onChange={handleChange}
                  required
                />
                <div className="form-text">Must be exactly 10 digits.</div>
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Account Type</label>
                <input
                  type="text"
                  className="form-control rounded-3 bg-light"
                  value={roleLabel(formData.roleid)}
                  readOnly
                />
              </div>
              <div className="col-12 d-flex justify-content-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="btn btn-light border rounded-pill px-4"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary rounded-pill px-5 fw-bold"
                  disabled={saving}
                >
                  {saving ? (
                    <><span className="spinner-border spinner-border-sm me-2"></span>Saving...</>
                  ) : (
                    <><i className="bi bi-check-circle me-2"></i>Save Changes</>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : (
        /* ───── VIEW MODE ───── */
        <div className="row g-4">
          {/* Avatar Card */}
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm rounded-4 text-center p-4 h-100">
              <div
                className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                style={{
                  width: "100px",
                  height: "100px",
                  background: "linear-gradient(135deg, #0d6efd, #6610f2)",
                  fontSize: "2.2rem",
                  fontWeight: "bold",
                  color: "#fff",
                }}
              >
                {avatarInitials}
              </div>
              <h4 className="fw-bold text-dark mb-1">
                {user?.firstname ? `${user.firstname} ${user.lastname || ""}`.trim() : user?.username || "User"}
              </h4>
              <p className="text-muted small mb-3">@{user?.username}</p>
              <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-2 rounded-pill">
                {roleLabel(user?.roleid)}
              </span>
            </div>
          </div>

          {/* Details Card */}
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
              <h5 className="fw-bold text-dark mb-4 border-bottom pb-3">
                <i className="bi bi-person-lines-fill text-primary me-2"></i>Account Details
              </h5>
              <div className="row g-3">
                {[
                  { label: "First Name", value: user?.firstname || "—", icon: "bi-person" },
                  { label: "Last Name", value: user?.lastname || "—", icon: "bi-person" },
                  { label: "Username", value: user?.username || "—", icon: "bi-at" },
                  { label: "Email Address", value: user?.email || "—", icon: "bi-envelope" },
                  { label: "Contact Number", value: user?.contactnumber || "—", icon: "bi-telephone" },
                  { label: "Account Type", value: roleLabel(user?.roleid), icon: "bi-shield-check" },
                ].map((item) => (
                  <div className="col-md-6" key={item.label}>
                    <div className="bg-light rounded-3 p-3">
                      <p className="text-muted small mb-1">
                        <i className={`bi ${item.icon} me-1`}></i>{item.label}
                      </p>
                      <p className="fw-semibold text-dark mb-0">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="col-12">
            <div className="card border-0 border-danger-subtle shadow-sm rounded-4 p-4" style={{ borderLeft: "4px solid #dc3545" }}>
              <h5 className="fw-bold text-danger mb-2">
                <i className="bi bi-exclamation-triangle-fill me-2"></i>Danger Zone
              </h5>
              <p className="text-muted small mb-3">
                Permanently delete your account and all associated data. This action cannot be undone.
              </p>
              {!showDeleteConfirm ? (
                <button
                  className="btn btn-outline-danger rounded-pill px-4 fw-semibold"
                  onClick={() => setShowDeleteConfirm(true)}
                >
                  <i className="bi bi-trash3 me-2"></i>Delete My Account
                </button>
              ) : (
                <div className="d-flex flex-wrap align-items-center gap-3">
                  <span className="fw-semibold text-danger small">
                    <i className="bi bi-question-circle me-1"></i>Are you absolutely sure? This cannot be undone.
                  </span>
                  <button
                    className="btn btn-danger rounded-pill px-4 fw-bold"
                    onClick={handleDeleteAccount}
                    disabled={deleting}
                  >
                    {deleting ? (
                      <><span className="spinner-border spinner-border-sm me-2"></span>Deleting...</>
                    ) : (
                      <><i className="bi bi-trash3-fill me-2"></i>Yes, Delete My Account</>
                    )}
                  </button>
                  <button
                    className="btn btn-light border rounded-pill px-4"
                    onClick={() => setShowDeleteConfirm(false)}
                    disabled={deleting}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;