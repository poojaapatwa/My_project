import React from "react";

function WhyChooseUs() {
  const features = [
    {
      icon: "bi-patch-check-fill",
      title: "100% Verified Venues",
      desc: "Every venue listed undergo rigorous registration and quality checks.",
    },
    {
      icon: "bi-stars",
      title: "AI Powered Event Planner",
      desc: "Instant AI budget calculations and event checklists.",
    },
    {
      icon: "bi-shield-lock-fill",
      title: "Secure Instant Booking",
      desc: "Transparent pricing with no hidden charges or commission fees.",
    },
    {
      icon: "bi-headset",
      title: "24/7 Concierge Support",
      desc: "Dedicated support team assisting from venue discovery to event day.",
    },
  ];

  return (
    <section className="container py-5">
      <div className="row g-4 align-items-center">
        <div className="col-lg-6">
          <img
            src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&auto=format&fit=crop&q=80"
            alt="Venue Celebration"
            className="img-fluid rounded-4 shadow"
          />
        </div>
        <div className="col-lg-6">
          <span className="badge bg-primary-subtle text-primary px-3 py-2 rounded-pill fw-semibold mb-2">
            Why PickMyVenue
          </span>
          <h2 className="fw-bold text-dark mb-4">Making Event Planning Simple & Memorable</h2>
          <div className="row g-4">
            {features.map((f, index) => (
              <div className="col-sm-6" key={index}>
                <div className="d-flex gap-3">
                  <div className="bg-primary text-white rounded-3 p-3 d-flex align-items-center justify-content-center" style={{ width: "48px", height: "48px" }}>
                    <i className={`bi ${f.icon} fs-4`}></i>
                  </div>
                  <div>
                    <h6 className="fw-bold text-dark mb-1">{f.title}</h6>
                    <small className="text-muted">{f.desc}</small>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default WhyChooseUs;
