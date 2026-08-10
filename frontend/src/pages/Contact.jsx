import React from "react";
import { Link } from "react-router-dom";

function Contact() {
  return (
    <div className="container py-5">
      <div className="row justify-content-center text-center">
        <div className="col-lg-8">
          <div className="bg-warning-subtle text-warning rounded-circle d-inline-flex p-4 mb-4 shadow-sm">
            <i className="bi bi-envelope-paper-fill fs-1"></i>
          </div>
          <h1 className="fw-bold text-dark mb-3">Contact Us</h1>
          <p className="lead text-secondary mb-4">
            Have questions or need assistance? Reach out to our PickMyVenue support team.
          </p>

          <div className="row g-4 text-start mb-4">
            <div className="col-md-6">
              <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
                <i className="bi bi-geo-alt-fill text-primary fs-3 mb-2"></i>
                <h5 className="fw-bold">Headquarters</h5>
                <p className="text-muted mb-0">Pune, Maharashtra, India</p>
              </div>
            </div>
            <div className="col-md-6">
              <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
                <i className="bi bi-envelope-fill text-primary fs-3 mb-2"></i>
                <h5 className="fw-bold">Email Support</h5>
                <p className="text-muted mb-0">support@pickmyvenue.com</p>
              </div>
            </div>
          </div>

          <Link to="/" className="btn btn-primary rounded-pill px-4">
            <i className="bi bi-house-door me-2"></i>Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Contact;
