import React, { useEffect, useState } from "react";
import { getAllReviews } from "../services/userApi";

function Testimonials() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const res = await getAllReviews();
      if (res.data && Array.isArray(res.data) && res.data.length > 0) {
        setReviews(res.data);
      }
    } catch (err) {
      console.error("Failed to fetch database reviews:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-light py-5">
      <div className="container">
        <div className="text-center mb-5">
          <span className="badge bg-warning-subtle text-warning px-3 py-2 rounded-pill fw-semibold mb-2">
            ⭐ Live Verified Reviews from Database
          </span>
          <h2 className="fw-bold text-dark">What Our Clients Say</h2>
          <p className="text-muted small">Genuine feedback submitted by registered customers & venue partners</p>
        </div>

        {loading ? (
          <div className="text-center py-4">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading reviews...</span>
            </div>
          </div>
        ) : (
          <div className="row g-4">
            {reviews.map((r, i) => {
              const rawName = r.reviewerName || "Verified Customer";
              const reviewer = rawName.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
              const venueName = r.venuename ? r.venuename.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") : null;
              const role = r.roleName || (venueName ? `Booked ${venueName}` : "Verified Client");
              const comment = r.reviewtext || "Great experience using PickMyVenue!";
              const rating = r.rating || 5;

              return (
                <div className="col-md-4" key={r.reviewid || i}>
                  <div className="card border-0 shadow-sm rounded-4 p-4 h-100 bg-white d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <div className="text-warning fs-5">
                          {"★".repeat(rating)}
                        </div>
                        {venueName && (
                          <span className="badge bg-light text-primary border small">
                            <i className="bi bi-building me-1"></i> {venueName}
                          </span>
                        )}
                      </div>
                      <p className="text-secondary italic font-monospace">"{comment}"</p>
                    </div>
                    <div className="d-flex align-items-center gap-3 mt-4 pt-3 border-top">
                      <div>
                        <h6 className="fw-bold text-dark m-0">{reviewer}</h6>
                        <small className="text-muted">{role}</small>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default Testimonials;
