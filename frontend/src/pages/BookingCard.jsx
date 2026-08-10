import React from "react";
import { Link } from "react-router-dom";

const BookingCard = ({ booking, onCancel, onReview, onAddReview }) => {
  const handleReviewClick = onReview || onAddReview;
  const venue = booking.venue || {};
  const isConfirmed = booking.bookingstatus === true;
  const statusLabel = isConfirmed ? "CONFIRMED" : "CANCELLED";
  const bookingId = booking.bookingid;
  // Use the actual totalamount paid (includes add-ons + GST); fall back to venue base price
  const price = booking.totalamount != null ? Number(booking.totalamount) : (venue.priceperday || 0);
  const hasTotalAmount = booking.totalamount != null;

  return (
    <div className="pmv-card p-4 mb-3">
      <div className="row g-3 align-items-center">
        {/* Venue Thumbnail Image */}
        <div className="col-md-3">
          <img
            src={
              venue.imageurl && !venue.imageurl.includes("image1.jpg") && !venue.imageurl.includes("image2.jpg")
                ? venue.imageurl
                : "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800"
            }
            alt="Venue Preview"
            className="img-fluid rounded-3 w-100 object-fit-cover shadow-sm"
            style={{ height: "135px" }}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800";
            }}
          />
        </div>

        {/* Booking & Venue Details */}
        <div className="col-md-6">
          <div className="d-flex align-items-center gap-2 mb-1">
            <span className="badge bg-success-subtle text-success border border-success-subtle">
              <i className="bi bi-patch-check me-1"></i>Verified Booking
            </span>
            <span className={`badge-status ${isConfirmed ? "badge-confirmed" : "badge-cancelled"}`}>
              {statusLabel}
            </span>
            <span className="badge bg-light text-secondary border">
              {booking.slotTime || "Full Day Slot"}
            </span>
          </div>

          <h5 className="fw-bold mb-1 text-dark">
            {venue.venuename || "Reserved Venue"}
          </h5>

          <p className="text-muted small mb-2">
            <i className="bi bi-geo-alt-fill text-danger me-1"></i>
            {venue.address || "Baner, Pune"}
          </p>

          <div className="d-flex flex-wrap gap-3 small text-secondary">
            <div>
              <i className="bi bi-calendar-event text-primary me-1"></i>
              <strong>Booking Date:</strong> {booking.bookingdate}
            </div>
            <div>
              <i className="bi bi-people-fill text-info me-1"></i>
              <strong>Capacity:</strong> {venue.capacity || 300} Guests
            </div>
            {venue.gstno && (
              <div>
                <i className="bi bi-file-text text-warning me-1"></i>
                <strong>GST No:</strong> {venue.gstno}
              </div>
            )}
          </div>
        </div>

        {/* Price & Action Buttons */}
        <div className="col-md-3 text-md-end d-flex flex-column justify-content-between h-100">
          <div>
            <span className="text-muted small d-block">
              {hasTotalAmount ? "Total Amount Paid" : "Price Per Day"}
            </span>
            <h4 className="fw-bold text-success mb-3">
              ₹{Number(price).toLocaleString("en-IN")}
            </h4>
          </div>

          <div className="d-grid gap-2">
            <Link
              to={`/booking/details/${bookingId}`}
              className="btn btn-sm btn-primary rounded-pill fw-semibold py-2"
            >
              <i className="bi bi-eye me-1"></i> Details
            </Link>

            {isConfirmed && (
              <>
                <button
                  type="button"
                  onClick={() => handleReviewClick && handleReviewClick(booking)}
                  className="btn btn-sm btn-outline-warning text-dark rounded-pill fw-semibold"
                >
                  <i className="bi bi-star-fill text-warning me-1"></i> Review
                </button>

                <button
                  type="button"
                  onClick={() => onCancel && onCancel(bookingId)}
                  className="btn btn-sm btn-outline-danger rounded-pill fw-semibold"
                >
                  <i className="bi bi-x-circle me-1"></i> Cancel
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingCard;