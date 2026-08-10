import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function ForgotPassword() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [alert, setAlert] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!identifier) {
      setAlert({ type: "danger", text: "Please enter your username or email address." });
      return;
    }

    setLoading(true);
    // Simulate password reset request
    setTimeout(() => {
      setLoading(false);
      setAlert({
        type: "success",
        text: `Password reset instructions have been sent for account "${identifier}". Please check your email inbox.`
      });
    }, 1000);
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card shadow-lg border-0 rounded-4">
            <div className="card-body p-5">
              <div className="text-center mb-4">
                <div className="bg-warning-subtle text-warning rounded-circle d-inline-flex align-items-center justify-content-center mb-3 shadow-sm" style={{ width: "60px", height: "60px" }}>
                  <i className="bi bi-shield-lock-fill fs-2"></i>
                </div>
                <h3 className="fw-bold text-dark m-0">Forgot Password?</h3>
                <p className="text-muted small">Enter your username or email to recover access</p>
              </div>

              {alert.text && (
                <div className={`alert alert-${alert.type} alert-dismissible fade show rounded-3 small`}>
                  {alert.text}
                  <button type="button" className="btn-close" onClick={() => setAlert({ type: "", text: "" })}></button>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="form-label fw-semibold text-dark">Username or Email</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0">
                      <i className="bi bi-envelope-at text-muted"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control border-start-0 ps-0"
                      placeholder="Enter username or email"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-warning text-dark w-100 rounded-pill py-2 fw-bold shadow-sm mb-3"
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Sending Reset Link...
                    </>
                  ) : (
                    "Reset Password"
                  )}
                </button>
              </form>

              <div className="text-center mt-4 pt-3 border-top">
                <Link to="/login" className="text-decoration-none fw-semibold text-primary">
                  <i className="bi bi-arrow-left me-1"></i> Back to Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
