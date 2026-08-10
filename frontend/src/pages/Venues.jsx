import React from "react";
import { Link } from "react-router-dom";

function Venues() {
  return (
    <div className="container py-5 text-center">
      <div className="bg-secondary-subtle text-secondary rounded-circle d-inline-flex p-4 mb-4 shadow-sm">
        <i className="bi bi-building fs-1"></i>
      </div>
      <h1 className="fw-bold text-dark mb-3">Venues Directory</h1>
      <p className="lead text-secondary mb-4">
        Explore and browse all verified venues on PickMyVenue.
      </p>
      <Link to="/" className="btn btn-primary rounded-pill px-4">
        <i className="bi bi-house-door me-2"></i>Back to Home
      </Link>
    </div>
  );
}

export default Venues;
