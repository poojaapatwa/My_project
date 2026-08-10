import React from "react";

const VenueCompareModal = ({ compareVenues, onClose, onSelectVenueForBooking }) => {
  if (!compareVenues || compareVenues.length === 0) return null;

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{ backgroundColor: "rgba(0,0,0,0.6)", zIndex: 1060 }}
    >
      <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
        <div className="modal-content border-0 shadow-lg rounded-3 overflow-hidden">
          {/* Header */}
          <div className="modal-header bg-dark text-white p-3">
            <h5 className="modal-title fw-bold d-flex align-items-center gap-2">
              <i className="bi bi-layout-split text-warning"></i> Side-by-Side Venue Comparison ({compareVenues.length})
            </h5>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={onClose}
            ></button>
          </div>

          {/* Body */}
          <div className="modal-body p-4">
            <div className="table-responsive">
              <table className="table table-bordered align-middle text-center mb-0">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: "180px", minWidth: "150px" }} className="text-start bg-secondary bg-opacity-10">
                      Feature / Attribute
                    </th>
                    {compareVenues.map((venue) => (
                      <th key={venue.venueid} style={{ minWidth: "220px" }}>
                        <div className="fw-bold text-primary fs-6 mb-1">{venue.venuename}</div>
                        <span className="badge bg-success-subtle text-success border border-success-subtle">
                          <i className="bi bi-shield-check me-1"></i>Verified
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {/* Photo Row */}
                  <tr>
                    <td className="fw-semibold text-start table-light">Preview Photo</td>
                    {compareVenues.map((venue) => (
                      <td key={venue.venueid}>
                        <div style={{ height: "120px" }} className="rounded-3 overflow-hidden bg-light position-relative">
                          {venue.imageurl ? (
                            <img
                              src={venue.imageurl}
                              alt={venue.venuename}
                              className="w-100 h-100 object-fit-cover"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.style.display = "none";
                                e.target.nextSibling.style.display = "flex";
                              }}
                            />
                          ) : null}
                          <div
                            className="w-100 h-100 bg-secondary bg-gradient text-white d-flex align-items-center justify-content-center flex-column"
                            style={{ display: venue.imageurl ? "none" : "flex" }}
                          >
                            <i className="bi bi-building fs-3"></i>
                          </div>
                        </div>
                      </td>
                    ))}
                  </tr>

                  {/* Location Row */}
                  <tr>
                    <td className="fw-semibold text-start table-light">Location</td>
                    {compareVenues.map((venue) => (
                      <td key={venue.venueid}>
                        <div className="fw-semibold text-dark">
                          <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                          {venue.cityName || "N/A"}
                        </div>
                        <small className="text-muted">{venue.stateName || ""}</small>
                      </td>
                    ))}
                  </tr>

                  {/* Hall Dimensions */}
                  <tr>
                    <td className="fw-semibold text-start table-light">Hall Dimensions</td>
                    {compareVenues.map((venue) => (
                      <td key={venue.venueid}>
                        <span className="badge bg-info text-dark px-3 py-2 rounded-pill">
                          <i className="bi bi-bounding-box-squares me-1"></i>
                          {venue.dimensions || `${(venue.capacity || 200) * 15} sq. ft.`}
                        </span>
                      </td>
                    ))}
                  </tr>

                  {/* Capacity */}
                  <tr>
                    <td className="fw-semibold text-start table-light">Guest Capacity</td>
                    {compareVenues.map((venue) => (
                      <td key={venue.venueid}>
                        <i className="bi bi-people-fill text-primary me-1"></i>
                        <strong>{venue.capacity ? `${venue.capacity} Guests` : "N/A"}</strong>
                      </td>
                    ))}
                  </tr>

                  {/* Daily Base Price */}
                  <tr>
                    <td className="fw-semibold text-start table-light">Daily Base Rate</td>
                    {compareVenues.map((venue) => (
                      <td key={venue.venueid} className="fw-bold text-dark fs-6">
                        ₹{(venue.priceperday || 0).toLocaleString("en-IN")}
                      </td>
                    ))}
                  </tr>

                  {/* GST Tax 18% */}
                  <tr>
                    <td className="fw-semibold text-start table-light">GST Tax (18%)</td>
                    {compareVenues.map((venue) => (
                      <td key={venue.venueid} className="text-muted small">
                        + ₹{((venue.priceperday || 0) * 0.18).toLocaleString("en-IN")}
                      </td>
                    ))}
                  </tr>

                  {/* Total Amount Payable */}
                  <tr className="table-primary bg-opacity-10">
                    <td className="fw-bold text-start table-primary">Total Payable</td>
                    {compareVenues.map((venue) => {
                      const total = (venue.priceperday || 0) * 1.18;
                      return (
                        <td key={venue.venueid} className="fw-bold text-primary fs-6">
                          ₹{total.toLocaleString("en-IN")}
                        </td>
                      );
                    })}
                  </tr>

                  {/* Action Row */}
                  <tr>
                    <td className="fw-semibold text-start table-light">Action</td>
                    {compareVenues.map((venue) => (
                      <td key={venue.venueid}>
                        <button
                          className="btn btn-sm btn-primary rounded-pill px-3 fw-semibold"
                          onClick={() => {
                            onClose();
                            onSelectVenueForBooking(venue);
                          }}
                        >
                          Book This Venue
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer */}
          <div className="modal-footer bg-light p-3">
            <button className="btn btn-secondary rounded-pill px-4" onClick={onClose}>
              Close Comparison
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VenueCompareModal;
