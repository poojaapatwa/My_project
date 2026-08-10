import React from "react";
import { Link } from "react-router-dom";

function About() {
  return (
    <div className="container py-5">
      <div className="row justify-content-center text-center">
        <div className="col-lg-8">
          <div className="bg-primary-subtle text-primary rounded-circle d-inline-flex p-4 mb-4 shadow-sm">
            <i className="bi bi-info-circle-fill fs-1"></i>
          </div>
          <h1 className="fw-bold text-dark mb-3">About PickMyVenue</h1>
          <p className="lead text-secondary mb-4">
            PickMyVenue is your all-in-one platform for finding, planning, and booking perfect venues and event services across India.
          </p>
          <div className="card border-0 shadow-sm rounded-4 p-4 text-start mb-4">
            <h4 className="fw-semibold text-primary mb-3">Our Mission</h4>
            <p className="text-muted">
              We empower event organizers, couples, families, and businesses to connect seamlessly with verified venue owners and top-tier service providers. Integrated with AI event planning, PickMyVenue makes event management effortless.
            </p>
          </div>
          <Link to="/" className="btn btn-primary rounded-pill px-4">
            <i className="bi bi-house-door me-2"></i>Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default About;
