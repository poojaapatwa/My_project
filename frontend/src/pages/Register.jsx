import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/authApi";

export const getDashboardRouteByRole = (roleid) => {
  const role = Number(roleid);
  if (role === 1) return "/admin/dashboard";
  if (role === 3) return "/vendor/dashboard";
  if (role === 4) return "/serviceprovider/dashboard";
  return "/user/dashboard"; // Default Customer role 2
};

function Register() {
  const navigate = useNavigate();

  // Redirect already-logged-in users to their dashboard
  useEffect(() => {
    const token = localStorage.getItem("token");
    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");
      if (token && user && (user.userid || user.id)) {
        navigate(getDashboardRouteByRole(user.roleid), { replace: true });
      }
    } catch {
      // corrupted localStorage — ignore
    }
  }, [navigate]);

  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    username: "",
    email: "",
    contactnumber: "",
    password: "",
    confirmPassword: "",
    roleid: "2",
  });

  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ type: "", text: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "contactnumber") {
      const digitsOnly = value.replace(/\D/g, "").slice(0, 10);
      setFormData({ ...formData, contactnumber: digitsOnly });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!/^\d{10}$/.test(formData.contactnumber.trim())) {
      setAlert({ type: "danger", text: "Contact number must be exactly 10 digits!" });
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setAlert({ type: "danger", text: "Passwords do not match!" });
      return;
    }

    const roleNumber = Number(formData.roleid) || 2;

    const payload = {
      firstname: formData.firstname.trim(),
      lastname: formData.lastname.trim(),
      username: formData.username.trim(),
      email: formData.email.trim(),
      contactnumber: formData.contactnumber.trim(),
      password: formData.password,
      roleid: roleNumber,
    };

    try {
      setLoading(true);
      setAlert({ type: "", text: "" });

      // Register user in auth-service
      await registerUser(payload);

      setAlert({
        type: "success",
        text: "Registration successful! Redirecting to login page...",
      });

      // Redirect to Login page so user logs in with their credentials
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      console.error("Registration error:", err);
      setAlert({
        type: "danger",
        text: err.response?.data?.message || "Registration failed. Username or Email may already exist.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card shadow-lg border-0 rounded-4">
            <div className="card-body p-5">
              <div className="text-center mb-4">
                <h3 className="fw-bold text-dark m-0">Create Account</h3>
                <p className="text-muted small">Register as a Customer, Venue Owner, or Service Provider</p>
              </div>

              {alert.text && (
                <div className={`alert alert-${alert.type} alert-dismissible fade show rounded-3 small`}>
                  {alert.text}
                  <button type="button" className="btn-close" onClick={() => setAlert({ type: "", text: "" })}></button>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  {/* First Name & Last Name Fields */}
                  <div className="col-md-6">
                    <label className="form-label fw-semibold text-dark">First Name</label>
                    <input
                      type="text"
                      name="firstname"
                      className="form-control"
                      placeholder="e.g. Rahul"
                      value={formData.firstname}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold text-dark">Last Name</label>
                    <input
                      type="text"
                      name="lastname"
                      className="form-control"
                      placeholder="e.g. Sharma"
                      value={formData.lastname}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  {/* Username & Email Fields */}
                  <div className="col-md-6">
                    <label className="form-label fw-semibold text-dark">Username</label>
                    <input
                      type="text"
                      name="username"
                      className="form-control"
                      placeholder="e.g. rahul_sharma"
                      value={formData.username}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold text-dark">Email Address</label>
                    <input
                      type="email"
                      name="email"
                      className="form-control"
                      placeholder="name@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  {/* Contact Number */}
                  <div className="col-12">
                    <label className="form-label fw-semibold text-dark">Contact Number</label>
                    <input
                      type="tel"
                      name="contactnumber"
                      className="form-control"
                      placeholder="10 digit mobile number"
                      maxLength={10}
                      pattern="[0-9]{10}"
                      value={formData.contactnumber}
                      onChange={handleChange}
                      required
                    />
                    <div className="form-text small">Must be exactly 10 digits.</div>
                  </div>

                  {/* Password & Confirm Password */}
                  <div className="col-md-6">
                    <label className="form-label fw-semibold text-dark">Password</label>
                    <div className="input-group">
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        className="form-control border-end-0"
                        placeholder="Create password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                      />
                      <button
                        type="button"
                        className="input-group-text bg-light text-muted border-start-0 btn btn-link p-2 text-decoration-none"
                        onClick={() => setShowPassword(!showPassword)}
                        title={showPassword ? "Hide Password" : "Show Password"}
                      >
                        <i className={`bi ${showPassword ? "bi-eye-slash-fill text-primary" : "bi-eye-fill"}`}></i>
                      </button>
                    </div>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold text-dark">Confirm Password</label>
                    <div className="input-group">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        className="form-control border-end-0"
                        placeholder="Confirm password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                      />
                      <button
                        type="button"
                        className="input-group-text bg-light text-muted border-start-0 btn btn-link p-2 text-decoration-none"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        title={showConfirmPassword ? "Hide Password" : "Show Password"}
                      >
                        <i className={`bi ${showConfirmPassword ? "bi-eye-slash-fill text-primary" : "bi-eye-fill"}`}></i>
                      </button>
                    </div>
                  </div>

                  {/* Role Select */}
                  <div className="col-12">
                    <label className="form-label fw-semibold text-dark">Register As Role</label>
                    <select
                      name="roleid"
                      className="form-select"
                      value={formData.roleid}
                      onChange={handleChange}
                      required
                    >
                      <option value="2">Customer / User</option>
                      <option value="3">Venue Owner</option>
                      <option value="4">Service Provider</option>
                    </select>
                  </div>

                  <div className="col-12 mt-4">
                    <button
                      type="submit"
                      className="btn btn-primary w-100 rounded-pill py-2 fw-bold shadow-sm"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          Registering Account...
                        </>
                      ) : (
                        "Create Account"
                      )}
                    </button>
                  </div>
                </div>
              </form>

              <p className="text-center mt-4 mb-0 small text-muted">
                Already have an account?{" "}
                <Link to="/login" className="fw-bold text-primary text-decoration-none">
                  Login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;