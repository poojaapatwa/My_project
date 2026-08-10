import React from "react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="bg-dark text-white pt-5 pb-4 mt-5">
      <div className="container">
        <div className="row g-4 mb-4">
          <div className="col-lg-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center" style={{ width: "40px", height: "40px" }}>
                <i className="bi bi-building fs-5"></i>
              </div>
              <h4 className="fw-bold m-0 text-white">
                Pick<span className="text-primary">My</span>Venue
              </h4>
            </div>
            <p className="text-secondary small">
              India's premier venue booking & AI event planning platform. Discover banquet halls, resorts, wedding venues and party lawns with instant online reservations.
            </p>
          </div>

          <div className="col-6 col-lg-2">
            <h6 className="fw-bold text-white mb-3">Quick Links</h6>
            <ul className="list-unstyled small d-grid gap-2">
              <li><Link to="/" className="text-secondary text-decoration-none">Home</Link></li>
              <li><Link to="/about" className="text-secondary text-decoration-none">About Us</Link></li>
              <li><Link to="/contact" className="text-secondary text-decoration-none">Contact Us</Link></li>
            </ul>
          </div>

          <div className="col-6 col-lg-3">
            <h6 className="fw-bold text-white mb-3">Portals & Login</h6>
            <ul className="list-unstyled small d-grid gap-2">
              <li><Link to="/login" className="text-secondary text-decoration-none">Customer Login</Link></li>
              <li><Link to="/login" className="text-secondary text-decoration-none">Venue Partner Login</Link></li>
              <li><Link to="/register" className="text-secondary text-decoration-none">Register Account</Link></li>
            </ul>
          </div>

          <div className="col-lg-3">
            <h6 className="fw-bold text-white mb-3">Contact Support</h6>
            <p className="text-secondary small mb-1"><i className="bi bi-geo-alt me-2 text-primary"></i> Pune, Maharashtra, India</p>
            <p className="text-secondary small mb-1"><i className="bi bi-envelope me-2 text-primary"></i> support@pickmyvenue.com</p>
            <p className="text-secondary small mb-0"><i className="bi bi-telephone me-2 text-primary"></i> +91 98765 43210</p>
          </div>
        </div>

        <div className="border-top border-secondary pt-4 text-center small text-secondary">
          © {new Date().getFullYear()} PickMyVenue Inc. All rights reserved. Built with React & Spring Boot.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
