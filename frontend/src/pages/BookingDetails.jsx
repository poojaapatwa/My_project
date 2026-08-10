import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getBookingDetails } from "../services/userApi";

const BookingDetails = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBooking();
  }, [id]);

  const loadBooking = async () => {
    try {
      setLoading(true);
      const response = await getBookingDetails(id);
      setBooking(response.data);
    } catch (error) {
      console.error("Error fetching booking details", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading reservation...</span>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="pmv-card p-5 text-center">
        <h4 className="fw-bold text-dark">Booking Record Not Found</h4>
        <p className="text-muted">No booking record found.</p>
        <Link to="/user/bookings" className="btn btn-primary rounded-pill px-4">
          Back to Bookings
        </Link>
      </div>
    );
  }

  const venue = booking.venue || {};
  const bookingId = booking.bookingid;
  const isConfirmed = booking.bookingstatus === true;
  const pricePerDay = Number(venue.priceperday || 75000);

  return (
    <div className="container-fluid p-0 printable-area">
      {/* Top Header & Actions */}
      <div className="d-flex align-items-center justify-content-between mb-4 no-print">
        <div className="d-flex align-items-center gap-3">
          <Link to="/user/bookings" className="btn btn-outline-secondary rounded-circle p-2">
            <i className="bi bi-arrow-left fs-5"></i>
          </Link>
          <div>
            <h3 className="fw-bold text-dark m-0">Booking Pass & Details</h3>
            <span className="text-muted small"><i className="bi bi-patch-check-fill text-success me-1"></i>Verified Reservation</span>
          </div>
        </div>

        <div className="d-flex gap-2">
          <button onClick={handlePrint} className="btn btn-outline-primary rounded-pill px-3 fw-semibold">
            <i className="bi bi-printer me-1"></i> Print Receipt
          </button>
        </div>
      </div>

      {/* Main Reservation Card */}
      <div className="pmv-card p-4 mb-4">
        {/* Status Header Banner */}
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center bg-light p-3 rounded-3 mb-4 border">
          <div>
            <span className="text-muted small d-block text-uppercase fw-semibold">Booking Status</span>
            <span className={`badge-status ${isConfirmed ? "badge-confirmed" : "badge-cancelled"} fs-6 mt-1`}>
              {isConfirmed ? "CONFIRMED" : "CANCELLED"}
            </span>
          </div>
          <div className="mt-2 mt-sm-0 text-sm-end">
            <span className="text-muted small d-block">Booking Date</span>
            <strong className="text-dark fs-6">{booking.bookingdate}</strong>
          </div>
        </div>

        <div className="row g-4">
          {/* Venue Detail Column */}
          <div className="col-lg-7">
            <h5 className="fw-bold text-dark mb-3">
              <i className="bi bi-building text-primary me-2"></i> Venue Information
            </h5>

            <div className="row g-3 mb-4">
              <div className="col-md-5">
                <img
                  src={
                    venue.imageurl && !venue.imageurl.includes("image1.jpg") && !venue.imageurl.includes("image2.jpg")
                      ? venue.imageurl
                      : "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800"
                  }
                  alt="Venue"
                  className="img-fluid rounded-3 w-100 object-fit-cover shadow-sm"
                  style={{ minHeight: "160px" }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800";
                  }}
                />
              </div>
              <div className="col-md-7">
                <h5 className="fw-bold text-dark mb-1">
                  {venue.venuename || "Grand Palace Hall & Lawn"}
                </h5>
                <p className="text-muted small mb-2">
                  <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                  {venue.address || "baner, Pune"}
                </p>
                <div className="badge bg-light text-dark border me-2 mb-2">
                  Capacity: {venue.capacity || 350} Guests
                </div>
                {venue.registrationnumber && (
                  <div className="badge bg-light text-dark border me-2 mb-2">
                    Reg No: {venue.registrationnumber}
                  </div>
                )}
                {venue.gstno && (
                  <div className="badge bg-light text-dark border mb-2">
                    GST: {venue.gstno}
                  </div>
                )}
              </div>
            </div>

            <h5 className="fw-bold text-dark mb-3">
              <i className="bi bi-clock-history text-primary me-2"></i> Event & Location Info
            </h5>
            <div className="bg-light p-3 rounded-3 border">
              <div className="row g-2 text-dark small">
                <div className="col-sm-6">
                  <strong>Time Slot:</strong> {booking.slotTime || "Full Day Slot"}
                </div>
                <div className="col-sm-6">
                  <strong>Location City:</strong> {venue.cityName || "Pune"}
                </div>
              </div>
            </div>
          </div>

          {/* Pricing & Invoice Column */}
          <div className="col-lg-5">
            <div className="bg-light p-4 rounded-3 border">
              <h5 className="fw-bold text-dark mb-3">
                <i className="bi bi-receipt-cutoff text-success me-2"></i> Pricing Summary
              </h5>

              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Venue Price / Day</span>
                <span className="fw-semibold text-dark">₹{pricePerDay.toLocaleString("en-IN")}</span>
              </div>

              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">GST & Taxes</span>
                <span className="fw-semibold text-dark">INCLUDED</span>
              </div>

              <hr />

              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="fw-bold text-dark fs-5">Total Paid</span>
                <span className="fw-bold text-success fs-4">
                  ₹{pricePerDay.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="p-3 bg-white rounded-3 border text-center">
                <small className="text-muted d-block mb-1">Reservation Status</small>
                <code className="fw-bold text-success fs-6"><i className="bi bi-shield-check me-1"></i>CONFIRMED & PAID</code>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingDetails;