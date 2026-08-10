import { useState } from "react";
import { createEventPlan } from "../services/aiApi";

function AiPlanner() {
  const [formData, setFormData] = useState({
    eventType: "Wedding",
    city: "Pune",
    guests: "250",
    budget: "150000",
    services: "Catering, decoration, photography",
  });
  const [plan, setPlan] = useState("");
  const [modelInfo, setModelInfo] = useState("");
  const [suggestedVenues, setSuggestedVenues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await createEventPlan(formData);
      setPlan(res.data?.plan || "No plan generated.");
      setModelInfo(`${res.data?.source || "ai"} / ${res.data?.model || "planner"}`);
      setSuggestedVenues(res.data?.suggestedVenues || []);
    } catch (err) {
      console.error("AI planner error:", err);
      setErrorMsg("Unable to generate the event plan right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="container pb-5">
      <div className="card border-0 shadow-sm rounded-4">
        <div className="card-body p-4 p-lg-5">
          <div className="row g-4 align-items-start">
            <div className="col-lg-5 text-start">
              <span className="badge bg-warning-subtle text-warning px-3 py-2 mb-3">
                Free AI Planner
              </span>
              <h2 className="fw-bold text-dark mb-3">
                Plan Your Event Faster
              </h2>
              <p className="text-muted mb-3">
                Get venue, package, budget and checklist suggestions using real database records and smart AI analysis.
              </p>
              <div className="p-3 bg-light rounded-3 text-secondary small">
                <i className="bi bi-database-check me-2 text-primary"></i>
                <strong>Database Context Active:</strong> Recommends real venues directly from our database.
              </div>
            </div>

            <div className="col-lg-7">
              <form onSubmit={handleSubmit} className="text-start">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Event Type</label>
                    <input
                      className="form-control"
                      name="eventType"
                      value={formData.eventType}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold">City</label>
                    <input
                      className="form-control"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Guests</label>
                    <input
                      className="form-control"
                      name="guests"
                      value={formData.guests}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Budget (₹)</label>
                    <input
                      className="form-control"
                      name="budget"
                      value={formData.budget}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label fw-semibold">Needed Services</label>
                    <textarea
                      className="form-control"
                      name="services"
                      rows="2"
                      value={formData.services}
                      onChange={handleChange}
                    ></textarea>
                  </div>

                  <div className="col-12">
                    <button className="btn btn-primary rounded-pill px-4 fw-semibold" disabled={loading}>
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Querying Database & Generating Plan...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-stars me-2"></i>
                          Generate AI Plan & Recommendations
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>

              {errorMsg && <div className="alert alert-danger mt-4 mb-0">{errorMsg}</div>}

              {plan && (
                <div className="bg-light rounded-4 p-4 mt-4 text-start">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="fw-bold text-dark mb-0">Suggested AI Master Plan</h5>
                    <span className="badge bg-primary-subtle text-primary">{modelInfo}</span>
                  </div>
                  <pre className="mb-0 text-secondary" style={{ whiteSpace: "pre-wrap", fontFamily: "inherit" }}>
                    {plan}
                  </pre>
                </div>
              )}

              {/* Database Venue Recommendations */}
              {suggestedVenues && suggestedVenues.length > 0 && (
                <div className="mt-4 text-start">
                  <h5 className="fw-bold text-dark mb-3">
                    <i className="bi bi-building-check me-2 text-primary"></i>
                    Matched Venues from Database
                  </h5>
                  <div className="row g-3">
                    {suggestedVenues.map((v) => (
                      <div key={v.venueid || v.venuename} className="col-md-6">
                        <div className="card h-100 border-0 shadow-sm rounded-3 overflow-hidden">
                          {v.imageurl && (
                            <img
                              src={v.imageurl}
                              alt={v.venuename}
                              className="card-img-top"
                              style={{ height: "140px", objectFit: "cover" }}
                              onError={(e) => {
                                e.target.src = "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=600&q=80";
                              }}
                            />
                          )}
                          <div className="card-body p-3 d-flex flex-column justify-content-between">
                            <div>
                              <div className="d-flex justify-content-between align-items-start mb-2">
                                <h6 className="fw-bold mb-0 text-dark">{v.venuename}</h6>
                                <span className="badge bg-success-subtle text-success small">
                                  ₹{v.priceperday ? Number(v.priceperday).toLocaleString() : "N/A"}/day
                                </span>
                              </div>
                              <p className="text-muted small mb-2">
                                <i className="bi bi-geo-alt me-1 text-danger"></i>
                                {v.cityName || "City"} {v.address ? `• ${v.address}` : ""}
                              </p>
                              <div className="d-flex gap-2 mb-0">
                                <span className="badge bg-light text-dark border">
                                  <i className="bi bi-people me-1"></i>
                                  {v.capacity || 0} Capacity
                                </span>
                                {v.dimensions && (
                                  <span className="badge bg-light text-dark border">
                                    {v.dimensions}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AiPlanner;

