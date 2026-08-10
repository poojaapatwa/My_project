import React from "react";

function SearchBar() {
  return (
    <section className="container my-5">
      <div className="card shadow border-0 p-4">
        <div className="row g-3 align-items-end">
          {/* City */}
          <div className="col-md-3">
            <label className="form-label fw-semibold">City</label>
            <select className="form-select">
              <option>Select City</option>
              <option>Pune</option>
              <option>Mumbai</option>
              <option>Delhi</option>
              <option>Hyderabad</option>
            </select>
          </div>

          {/* Venue Type */}
          <div className="col-md-3">
            <label className="form-label fw-semibold">Venue Type</label>
            <select className="form-select">
              <option>Select Venue</option>
              <option>Banquet Hall</option>
              <option>Lawn</option>
              <option>Resort</option>
              <option>Conference Hall</option>
            </select>
          </div>

          {/* Event Type */}
          <div className="col-md-3">
            <label className="form-label fw-semibold">Event Type</label>
            <select className="form-select">
              <option>Select Event</option>
              <option>Wedding</option>
              <option>Birthday</option>
              <option>Corporate</option>
              <option>Reception</option>
            </select>
          </div>

          {/* Search Button */}
          <div className="col-md-3 d-grid">
            <button className="btn btn-primary btn-lg">
              <i className="bi bi-search me-2"></i>
              Search
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default SearchBar;