import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { getMyBookings, getUserProfile, addReview } from "../services/userApi";
import { getAllServiceProviders, requestServiceForBooking } from "../services/serviceProviderApi";
import { getVenueImage, handleImageError } from "../utils/imageUtils";

const UserDashboard = () => {
  const reduxUser = useSelector((state) => state.auth.user);
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const currentUser = reduxUser || storedUser;

  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [serviceProviders, setServiceProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: "", text: "" });

  const [reviewModalBooking, setReviewModalBooking] = useState(null);
  const [reviewData, setReviewData] = useState({ rating: 5, reviewtext: "" });

  const [requestModalData, setRequestModalData] = useState(null); // { provider, service }
  const [selectedBookingId, setSelectedBookingId] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const userId = currentUser?.userid || currentUser?.id;

      const [providersRes] = await Promise.all([
        getAllServiceProviders().catch(() => ({ data: [] }))
      ]);
      setServiceProviders(providersRes?.data || []);

      if (userId) {
        const [userRes, bookingsRes] = await Promise.all([
          getUserProfile(userId).catch(() => ({ data: currentUser })),
          getMyBookings(userId).catch(() => ({ data: [] }))
        ]);
        if (userRes?.data) setUser(userRes.data);
        setBookings(bookingsRes?.data || []);
      } else if (currentUser && Object.keys(currentUser).length > 0) {
        setUser(currentUser);
      }
    } catch (err) {
      console.error("Error loading dashboard metrics", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [currentUser?.userid, currentUser?.username]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewModalBooking) return;

    try {
      const activeUserId = currentUser?.userid || currentUser?.id || reviewModalBooking.userid;
      await addReview({
        userid: activeUserId,
        venueid: reviewModalBooking.venueid || 1,
        venuename: reviewModalBooking.venue?.venuename || "Venue",
        rating: reviewData.rating,
        reviewtext: reviewData.reviewtext
      });
      setAlert({ type: "success", text: "Your review has been published!" });
      setReviewModalBooking(null);
      setReviewData({ rating: 5, reviewtext: "" });
    } catch (err) {
      console.error("Error submitting review", err);
      setAlert({ type: "danger", text: "Failed to submit review." });
    } finally {
      setTimeout(() => setAlert({ type: "", text: "" }), 4000);
    }
  };

  const handleServiceRequestSubmit = async (e) => {
    e.preventDefault();
    if (!requestModalData || !selectedBookingId) return;

    try {
      const activeUserId = currentUser?.userid || currentUser?.id;
      await requestServiceForBooking({
        userid: activeUserId,
        bookingid: Number(selectedBookingId),
        providerid: requestModalData.provider.providerid,
        requeststatus: "pending"
      });
      setAlert({ type: "success", text: `Service request for ${requestModalData.service.servicename} submitted successfully!` });
      setRequestModalData(null);
      setSelectedBookingId("");
    } catch (err) {
      console.error("Error requesting service", err);
      setAlert({ type: "danger", text: "Failed to submit service request." });
    } finally {
      setTimeout(() => setAlert({ type: "", text: "" }), 4000);
    }
  };

  const allAvailableServices = serviceProviders.flatMap((provider) =>
    (provider.services || []).map((service) => ({
      provider,
      service
    }))
  );

  const totalBookings = bookings.length;
  const activeBookings = bookings.filter((b) => b.bookingstatus === true);
  const totalSpent = activeBookings.reduce(
    (sum, b) => sum + (Number(b.venue?.priceperday) || 0),
    0
  );

  const nextBooking = activeBookings[0];

  const displayUser = user || currentUser;
  const firstName = displayUser?.firstname
    ? displayUser.firstname.charAt(0).toUpperCase() + displayUser.firstname.slice(1)
    : "";
  const lastName = displayUser?.lastname
    ? displayUser.lastname.charAt(0).toUpperCase() + displayUser.lastname.slice(1)
    : "";
  const displayName = `${firstName} ${lastName}`.trim() || displayUser?.username || "User";

  return (
    <div className="container-fluid p-0">
      {/* Alert Banner */}
      {alert.text && (
        <div className={`alert alert-${alert.type} alert-dismissible fade show rounded-3 shadow-sm mb-4`} role="alert">
          {alert.text}
          <button type="button" className="btn-close" onClick={() => setAlert({ type: "", text: "" })}></button>
        </div>
      )}

      {/* Welcome Banner */}
      <div className="bg-primary text-white p-4 rounded-4 shadow-sm mb-4 position-relative overflow-hidden">
        <div className="row align-items-center">
          <div className="col-lg-8">
            <span className="badge bg-white text-primary mb-2 px-3 py-2 fw-semibold">
              <i className="bi bi-stars me-1"></i> PickMyVenue Customer Portal
            </span>
            <h2 className="fw-bold mb-2 text-white">
              Welcome back, {displayName}! 👋
            </h2>
            <p className="m-0 opacity-90">
              Manage your event reservations, book new venues, and view booking details.
            </p>
          </div>
          <div className="col-lg-4 text-lg-end mt-3 mt-lg-0">
            <Link to="/user/booknewvenue" className="btn btn-warning rounded-pill px-4 py-2 fw-bold text-dark shadow-sm">
              <i className="bi bi-plus-lg me-1"></i> Book New Venue
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="stat-card p-3 d-flex align-items-center justify-content-between">
            <div>
              <span className="text-muted fw-semibold small text-uppercase">Total Bookings</span>
              <h3 className="fw-bold m-0 mt-1">{loading ? "..." : totalBookings}</h3>
              <span className="small text-success fw-semibold">
                <i className="bi bi-check-circle me-1"></i> Active records
              </span>
            </div>
            <div className="icon-wrapper bg-primary-subtle text-primary">
              <i className="bi bi-calendar-event"></i>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="stat-card p-3 d-flex align-items-center justify-content-between">
            <div>
              <span className="text-muted fw-semibold small text-uppercase">Active Reservations</span>
              <h3 className="fw-bold m-0 mt-1 text-warning">{loading ? "..." : activeBookings.length}</h3>
              <span className="small text-muted fw-semibold">Confirmed events</span>
            </div>
            <div className="icon-wrapper bg-warning-subtle text-warning">
              <i className="bi bi-clock-history"></i>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="stat-card p-3 d-flex align-items-center justify-content-between">
            <div>
              <span className="text-muted fw-semibold small text-uppercase">Total Spent</span>
              <h3 className="fw-bold m-0 mt-1 text-success">
                {loading ? "..." : `₹${totalSpent.toLocaleString("en-IN")}`}
              </h3>
              <span className="small text-success fw-semibold">
                <i className="bi bi-wallet2 me-1"></i> Payments complete
              </span>
            </div>
            <div className="icon-wrapper bg-success-subtle text-success">
              <i className="bi bi-wallet2"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Next Event Highlight & Quick Actions */}
      <div className="row g-4 mb-4">
        {/* Next Active Booking */}
        <div className="col-lg-8">
          <div className="pmv-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h5 className="fw-bold m-0 text-dark">
                <i className="bi bi-calendar2-check text-primary me-2"></i> Next Active Reservation
              </h5>
              <Link to="/user/bookings" className="btn btn-sm btn-link text-primary text-decoration-none fw-semibold">
                View All <i className="bi bi-chevron-right"></i>
              </Link>
            </div>

            {nextBooking ? (
              <div className="card border-0 bg-light rounded-3 p-3">
                <div className="row g-3 align-items-center">
                  <div className="col-md-4">
                    <img
                      src={getVenueImage(nextBooking.venue?.imageurl)}
                      alt="Venue"
                      className="img-fluid rounded-3 w-100 object-fit-cover"
                      style={{ height: "140px" }}
                      onError={handleImageError}
                    />
                  </div>
                  <div className="col-md-8">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <h6 className="fw-bold m-0 fs-5 text-dark">
                        {nextBooking.venue?.venuename || "Reserved Venue"}
                      </h6>
                      <span className="badge-status badge-confirmed">
                        CONFIRMED
                      </span>
                    </div>
                    <p className="text-muted small mb-2">
                      <i className="bi bi-geo-alt text-danger me-1"></i>
                      {nextBooking.venue?.address || "Location Address"}
                    </p>
                    <div className="d-flex flex-wrap gap-3 text-secondary small mb-3">
                      <div>
                        <i className="bi bi-calendar3 text-primary me-1"></i>
                        <strong>Date:</strong> {nextBooking.bookingdate}
                      </div>
                      <div>
                        <i className="bi bi-people text-info me-1"></i>
                        <strong>Capacity:</strong> {nextBooking.venue?.capacity || 350} Guests
                      </div>
                      <div>
                        <i className="bi bi-tag text-success me-1"></i>
                        <strong>Price/Day:</strong> ₹{Number(nextBooking.venue?.priceperday || 75000).toLocaleString("en-IN")}
                      </div>
                    </div>
                    <div className="d-flex gap-2">
                      <Link to={`/booking/details/${nextBooking.bookingid}`} className="btn btn-sm btn-primary rounded-pill px-3">
                        Details
                      </Link>
                      <button
                        onClick={() => setReviewModalBooking(nextBooking)}
                        className="btn btn-sm btn-outline-warning text-dark rounded-pill px-3 fw-semibold"
                      >
                        <i className="bi bi-star-fill text-warning me-1"></i> Write Review
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-4 text-muted">
                <i className="bi bi-calendar-x fs-1 opacity-50"></i>
                <p className="mt-2">No active bookings found.</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Shortcuts */}
        <div className="col-lg-4">
          <div className="pmv-card p-4 h-100">
            <h5 className="fw-bold mb-3 text-dark">
              <i className="bi bi-lightning-charge text-warning me-2"></i> Quick Actions
            </h5>
            <div className="d-grid gap-2">
              <Link to="/user/profile" className="btn btn-light text-start p-3 rounded-3 d-flex align-items-center gap-3 border">
                <div className="bg-primary-subtle text-primary rounded-circle p-2">
                  <i className="bi bi-person-fill fs-5"></i>
                </div>
                <div>
                  <div className="fw-bold text-dark">User Profile</div>
                  <small className="text-muted">Personal & account details</small>
                </div>
              </Link>

              <Link to="/user/booknewvenue" className="btn btn-light text-start p-3 rounded-3 d-flex align-items-center gap-3 border">
                <div className="bg-success-subtle text-success rounded-circle p-2">
                  <i className="bi bi-building-add fs-5"></i>
                </div>
                <div>
                  <div className="fw-bold text-dark">Book New Venue</div>
                  <small className="text-muted">Search & reserve venues</small>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="pmv-card p-4">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h5 className="fw-bold m-0 text-dark">
            <i className="bi bi-clock-history text-secondary me-2"></i> Recent Booking Records
          </h5>
          <Link to="/user/bookings" className="btn btn-sm btn-outline-primary rounded-pill px-3">
            View All ({bookings.length})
          </Link>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Sr. No.</th>
                <th>Venue Name & Address</th>
                <th>Booking Date</th>
                <th>Price Per Day</th>
                <th>Status</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length > 0 ? (
                bookings.map((b, idx) => (
                  <tr key={b.bookingid || idx}>
                    <td>
                      <span className="fw-bold text-primary">{idx + 1}</span>
                    </td>
                    <td>
                      <div className="fw-semibold text-dark">{b.venue?.venuename || "Reserved Venue"}</div>
                      <small className="text-muted text-truncate d-block" style={{ maxWidth: "240px" }}>
                        <i className="bi bi-geo-alt text-danger me-1"></i> {b.venue?.address}
                      </small>
                    </td>
                    <td>{b.bookingdate}</td>
                    <td className="fw-bold text-dark">
                      ₹{Number(b.venue?.priceperday || 75000).toLocaleString("en-IN")}
                    </td>
                    <td>
                      <span className={`badge-status ${b.bookingstatus ? "badge-confirmed" : "badge-cancelled"}`}>
                        {b.bookingstatus ? "CONFIRMED" : "CANCELLED"}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="d-inline-flex gap-2">
                        <Link
                          to={`/booking/details/${b.bookingid}`}
                          className="btn btn-sm btn-light border text-dark fw-semibold"
                        >
                          Details
                        </Link>
                        {b.bookingstatus === true && (
                          <button
                            type="button"
                            onClick={() => setReviewModalBooking(b)}
                            className="btn btn-sm btn-outline-warning text-dark fw-semibold"
                          >
                            <i className="bi bi-star-fill text-warning me-1"></i> Review
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-3 text-muted">
                    No booking records available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Available Service Provider Packages */}
      <div className="pmv-card p-4 mt-4">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h5 className="fw-bold m-0 text-dark">
            <i className="bi bi-tools text-primary me-2"></i> Available Event Services & Packages
          </h5>
          <span className="badge bg-primary-subtle text-primary px-3 py-2 fw-semibold">
            {allAvailableServices.length} Package{allAvailableServices.length !== 1 ? "s" : ""} Offered
          </span>
        </div>

        {allAvailableServices.length > 0 ? (
          <div className="row g-3">
            {allAvailableServices.map(({ provider, service }, idx) => (
              <div key={service.serviceprovidertypeid || idx} className="col-12 col-md-6 col-lg-4">
                <div className="card h-100 border rounded-3 p-3 shadow-sm hover-shadow transition">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <span className="badge bg-success-subtle text-success fw-bold">
                      {service.servicename}
                    </span>
                    <h6 className="fw-bold text-primary m-0">
                      ₹{Number(service.cost || 0).toLocaleString("en-IN")}
                    </h6>
                  </div>
                  <h6 className="fw-bold text-dark mb-1">
                    {provider.providername || "Verified Service Provider"}
                  </h6>
                  <p className="text-muted small mb-2">
                    <i className="bi bi-geo-alt text-danger me-1"></i>
                    {provider.cityName || "City"} {provider.contactnumber ? `• 📞 ${provider.contactnumber}` : ""}
                  </p>
                  <div className="mt-auto pt-2 border-top d-flex justify-content-between align-items-center">
                    <small className="text-muted">Status: <span className="text-success fw-semibold">Available</span></small>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary rounded-pill px-3 fw-semibold"
                      onClick={() => {
                        setRequestModalData({ provider, service });
                        if (activeBookings.length > 0) {
                          setSelectedBookingId(String(activeBookings[0].bookingid));
                        }
                      }}
                    >
                      <i className="bi bi-plus-circle me-1"></i> Request Service
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-4 text-muted bg-light rounded-3">
            <i className="bi bi-box-seam fs-1 opacity-50"></i>
            <p className="mt-2 m-0">No service packages offered by service providers yet.</p>
          </div>
        )}
      </div>

      {/* Review Submission Modal */}
      {reviewModalBooking && (
        <div className="modal fade show d-block" style={{ backgroundColor: "rgba(0,0,0,0.5)" }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold text-dark">
                  <i className="bi bi-star-fill text-warning me-2"></i>Write a Review
                </h5>
                <button type="button" className="btn-close" onClick={() => setReviewModalBooking(null)}></button>
              </div>
              <form onSubmit={handleSubmitReview}>
                <div className="modal-body">
                  <p className="text-muted small mb-3">
                    Sharing review for: <strong>{reviewModalBooking.venue?.venuename || "Venue"}</strong>
                  </p>

                  <div className="mb-3">
                    <label className="form-label fw-semibold text-dark">Rating</label>
                    <select
                      className="form-select"
                      value={reviewData.rating}
                      onChange={(e) => setReviewData({ ...reviewData, rating: Number(e.target.value) })}
                    >
                      <option value={5}>⭐⭐⭐⭐⭐ (5/5) - Excellent</option>
                      <option value={4}>⭐⭐⭐⭐ (4/5) - Very Good</option>
                      <option value={3}>⭐⭐⭐ (3/5) - Good</option>
                      <option value={2}>⭐⭐ (2/5) - Average</option>
                      <option value={1}>⭐ (1/5) - Poor</option>
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold text-dark">Your Review</label>
                    <textarea
                      className="form-control"
                      rows="4"
                      placeholder="Share your experience regarding food, ambience, service, etc..."
                      value={reviewData.reviewtext}
                      onChange={(e) => setReviewData({ ...reviewData, reviewtext: e.target.value })}
                      required
                    ></textarea>
                  </div>
                </div>

                <div className="modal-footer border-0 pt-0">
                  <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setReviewModalBooking(null)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary rounded-pill px-4 fw-bold">
                    Submit Review
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Service Request Modal */}
      {requestModalData && (
        <div className="modal fade show d-block" style={{ backgroundColor: "rgba(0,0,0,0.5)" }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold text-dark">
                  <i className="bi bi-tools text-primary me-2"></i>Request Service Package
                </h5>
                <button type="button" className="btn-close" onClick={() => setRequestModalData(null)}></button>
              </div>
              <form onSubmit={handleServiceRequestSubmit}>
                <div className="modal-body">
                  <div className="card bg-light border-0 p-3 mb-3 rounded-3">
                    <div className="fw-bold text-dark fs-6 mb-1">{requestModalData.service.servicename}</div>
                    <div className="text-primary fw-bold mb-1">
                      Cost: ₹{Number(requestModalData.service.cost || 0).toLocaleString("en-IN")}
                    </div>
                    <div className="text-muted small">
                      Provided by: <strong>{requestModalData.provider.providername}</strong> ({requestModalData.provider.cityName || "City"})
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold text-dark">Select Your Booking</label>
                    {activeBookings.length > 0 ? (
                      <select
                        className="form-select"
                        value={selectedBookingId}
                        onChange={(e) => setSelectedBookingId(e.target.value)}
                        required
                      >
                        {activeBookings.map((b) => (
                          <option key={b.bookingid} value={b.bookingid}>
                            Booking #{b.bookingid} - {b.venue?.venuename || "Venue"} ({b.bookingdate})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="alert alert-warning small mb-0">
                        You don't have any confirmed active bookings to request this service for. Please book a venue first!
                      </div>
                    )}
                  </div>
                </div>

                <div className="modal-footer border-0 pt-0">
                  <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setRequestModalData(null)}>
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary rounded-pill px-4 fw-bold"
                    disabled={activeBookings.length === 0 || !selectedBookingId}
                  >
                    Send Request
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;