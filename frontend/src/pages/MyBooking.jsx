import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import BookingCard from "./BookingCard";
import { getMyBookings, cancelBooking, addReview } from "../services/userApi";

const MyBookings = () => {
  const reduxUser = useSelector((state) => state.auth?.user);
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const currentUser = reduxUser || storedUser;

  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: "", text: "" });

  const [cancelModalId, setCancelModalId] = useState(null);
  const [reviewModalBooking, setReviewModalBooking] = useState(null);
  const [reviewData, setReviewData] = useState({ rating: 5, reviewtext: "" });

  useEffect(() => {
    loadBookings();
  }, [currentUser?.userid, currentUser?.id]);

  const loadBookings = async () => {
    try {
      setLoading(true);
      const userId = currentUser?.userid || currentUser?.id;
      const response = await getMyBookings(userId);
      setBookings(response.data || []);
    } catch (error) {
      console.error("Failed to load bookings", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelConfirm = async () => {
    if (!cancelModalId) return;
    try {
      await cancelBooking(cancelModalId);
      setBookings((prev) =>
        prev.map((b) =>
          b.bookingid === cancelModalId ? { ...b, bookingstatus: false } : b
        )
      );
      setAlert({ type: "warning", text: `Booking #${cancelModalId} has been cancelled.` });
    } catch (err) {
      console.error("Error cancelling booking", err);
    } finally {
      setCancelModalId(null);
      setTimeout(() => setAlert({ type: "", text: "" }), 4000);
    }
  };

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
    } finally {
      setTimeout(() => setAlert({ type: "", text: "" }), 4000);
    }
  };

  // Filter based on boolean bookingstatus
  const filteredBookings = bookings.filter((b) => {
    const matchesTab =
      activeTab === "ALL" ||
      (activeTab === "CONFIRMED" && b.bookingstatus === true) ||
      (activeTab === "CANCELLED" && b.bookingstatus === false);

    const venueName = b.venue?.venuename || "";
    const matchesSearch =
      venueName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(b.bookingid).includes(searchQuery);

    return matchesTab && matchesSearch;
  });

  return (
    <div className="container-fluid p-0">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
        <div>
          <h3 className="fw-bold text-dark m-0">My Bookings</h3>
          <p className="text-muted small m-0">
            Track status, view reservation details, cancel, or review your bookings
          </p>
        </div>
      </div>

      {/* Alert Banner */}
      {alert.text && (
        <div className={`alert alert-${alert.type} alert-dismissible fade show rounded-3 shadow-sm`} role="alert">
          {alert.text}
          <button type="button" className="btn-close" onClick={() => setAlert({ type: "", text: "" })}></button>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="bg-white p-3 rounded-4 shadow-sm border mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-md-6 col-lg-4">
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0 text-secondary">
                <i className="bi bi-search"></i>
              </span>
              <input
                type="text"
                className="form-control bg-light border-start-0"
                placeholder="Search by venue name or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-6 col-lg-8">
            <div className="d-flex flex-wrap gap-2 justify-content-md-end">
              <button
                className={`btn btn-sm rounded-pill px-3 fw-semibold ${activeTab === "ALL" ? "btn-primary" : "btn-light text-secondary border"}`}
                onClick={() => setActiveTab("ALL")}
              >
                All Bookings ({bookings.length})
              </button>
              <button
                className={`btn btn-sm rounded-pill px-3 fw-semibold ${activeTab === "CONFIRMED" ? "btn-success" : "btn-light text-secondary border"}`}
                onClick={() => setActiveTab("CONFIRMED")}
              >
                Confirmed ({bookings.filter((b) => b.bookingstatus === true).length})
              </button>
              <button
                className={`btn btn-sm rounded-pill px-3 fw-semibold ${activeTab === "CANCELLED" ? "btn-danger" : "btn-light text-secondary border"}`}
                onClick={() => setActiveTab("CANCELLED")}
              >
                Cancelled ({bookings.filter((b) => b.bookingstatus === false).length})
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bookings List / Cards */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading bookings...</span>
          </div>
        </div>
      ) : filteredBookings.length > 0 ? (
        <div className="row g-4">
          {filteredBookings.map((booking) => (
            <div className="col-12 col-xl-6" key={booking.bookingid}>
              <BookingCard
                booking={booking}
                onCancel={(id) => setCancelModalId(id)}
                onAddReview={(b) => setReviewModalBooking(b)}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-5 bg-white rounded-4 shadow-sm border">
          <div className="bg-light text-secondary rounded-circle d-inline-flex p-4 mb-3">
            <i className="bi bi-calendar-x fs-1"></i>
          </div>
          <h5 className="fw-bold text-dark">No Bookings Found</h5>
          <p className="text-muted small">You haven't made any venue reservations matching this criteria yet.</p>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {cancelModalId && (
        <div className="modal fade show d-block" style={{ backgroundColor: "rgba(0,0,0,0.5)" }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold text-danger">
                  <i className="bi bi-exclamation-triangle-fill me-2"></i>Cancel Booking
                </h5>
                <button type="button" className="btn-close" onClick={() => setCancelModalId(null)}></button>
              </div>
              <div className="modal-body text-secondary">
                Are you sure you want to cancel booking <strong>#{cancelModalId}</strong>? This action cannot be undone.
              </div>
              <div className="modal-footer border-0 pt-0">
                <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setCancelModalId(null)}>
                  Keep Booking
                </button>
                <button type="button" className="btn btn-danger rounded-pill px-4 fw-bold" onClick={handleCancelConfirm}>
                  Yes, Cancel Booking
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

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
    </div>
  );
};

export default MyBookings;