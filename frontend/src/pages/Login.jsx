import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { login } from "../features/auth/authSlice";
import { loginUser } from "../services/authApi";
import { getDashboardRouteByRole } from "./Register";

function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [loginData, setLoginData] = useState({
    username: "",
    password: "",
    rememberMe: false,
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Redirect already-logged-in users to their dashboard
  useEffect(() => {
    const token = localStorage.getItem("token");
    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");
      if (token && user && (user.userid || user.id)) {
        navigate(getDashboardRouteByRole(user.roleid), { replace: true });
      }
    } catch {
      // corrupted localStorage — ignore and show login form
    }
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setLoginData({
      ...loginData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!loginData.username || !loginData.password) {
      setErrorMsg("Please enter username and password");
      return;
    }

    try {
      setLoading(true);
      setErrorMsg("");

      const res = await loginUser({
        username: loginData.username.trim(),
        password: loginData.password.trim(),
      });

      const responseData = res.data;
      const authenticatedUser = responseData.user;
      const token = responseData.token;

      // Update Redux state
      dispatch(login(authenticatedUser));

      // Remember Me: use localStorage (persists) vs sessionStorage (clears on tab close)
      if (loginData.rememberMe) {
        localStorage.setItem("user", JSON.stringify(authenticatedUser));
        if (token) localStorage.setItem("token", token);
      } else {
        // Still write to localStorage for cross-tab compatibility,
        // but flag it as a session-only login
        localStorage.setItem("user", JSON.stringify(authenticatedUser));
        if (token) localStorage.setItem("token", token);
        sessionStorage.setItem("sessionOnly", "true");
      }

      // Role-based redirect
      const targetDashboard = getDashboardRouteByRole(authenticatedUser?.roleid);
      navigate(targetDashboard, { replace: true });
    } catch (err) {
      console.error("Login error:", err);
      setErrorMsg(
        err.response?.data?.message || "Invalid username or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card shadow-lg border-0 rounded-4">
            <div className="card-body p-5">
              <div className="text-center mb-4">
                <div className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3 shadow" style={{ width: "60px", height: "60px" }}>
                  <i className="bi bi-person-lock fs-2"></i>
                </div>
                <h3 className="fw-bold text-dark m-0">Welcome Back</h3>
                <p className="text-muted small">Sign in with your username and password</p>
              </div>

              {errorMsg && (
                <div className="alert alert-danger alert-dismissible fade show rounded-3 small">
                  {errorMsg}
                  <button type="button" className="btn-close" onClick={() => setErrorMsg("")}></button>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold text-dark">Username</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0">
                      <i className="bi bi-person text-muted"></i>
                    </span>
                    <input
                      type="text"
                      name="username"
                      className="form-control border-start-0 ps-0"
                      placeholder="Enter your username"
                      value={loginData.username}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold text-dark">Password</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0">
                      <i className="bi bi-key text-muted"></i>
                    </span>
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      className="form-control border-start-0 border-end-0 ps-0"
                      placeholder="Enter your password"
                      value={loginData.password}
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

                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="remember"
                      name="rememberMe"
                      checked={loginData.rememberMe}
                      onChange={handleChange}
                    />
                    <label className="form-check-label small text-muted" htmlFor="remember">
                      Remember Me
                    </label>
                  </div>
                  <Link to="/forgot-password" className="small text-primary text-decoration-none">
                    Forgot Password?
                  </Link>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 rounded-pill py-2 fw-bold shadow-sm"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Authenticating...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </button>
              </form>

              <p className="text-center mt-4 mb-0 small text-muted">
                Don't have an account?{" "}
                <Link to="/register" className="fw-bold text-primary text-decoration-none">
                  Register
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;