import React from "react";

function Hero() {
  return (
    <section className="container py-5">
      <div className="row align-items-center">
        {/* Left Side */}
        <div className="col-lg-6">
          <span className="badge bg-primary-subtle text-primary px-3 py-2 mb-3">
            ⭐ Trusted by 10,000+ Customers
          </span>
          <h1 className="display-4 fw-bold">
            Find Your <span className="text-primary">Perfect Venue</span>
            <br />
            For Every Occasion
          </h1>
          <p className="lead text-secondary mt-4">
            Discover banquet halls, wedding venues, resorts, conference halls and party lawns across India. Book your dream venue quickly, securely and at the best price.
          </p>
        </div>

        {/* Right Side */}
        <div className="col-lg-6">
          <div className="row g-3">
            <div className="col-6">
              <img
                src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=600"
                alt="Wedding Hall"
                className="img-fluid rounded-4 shadow"
              />
            </div>
            <div className="col-6">
              <img
                src="https://images.unsplash.com/photo-1511578314322-379afb476865?w=600"
                alt="Banquet Hall"
                className="img-fluid rounded-4 shadow"
              />
            </div>
            <div className="col-12">
              <img
                src="https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=1200"
                alt="Outdoor Venue"
                className="img-fluid rounded-4 shadow"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="row text-center mt-5">
        <div className="col-md-3 mb-3">
          <h2 className="fw-bold text-primary">1200+</h2>
          <p className="text-muted">Verified Venues</p>
        </div>
        <div className="col-md-3 mb-3">
          <h2 className="fw-bold text-primary">25+</h2>
          <p className="text-muted">Cities Covered</p>
        </div>
        <div className="col-md-3 mb-3">
          <h2 className="fw-bold text-primary">15000+</h2>
          <p className="text-muted">Successful Bookings</p>
        </div>
        <div className="col-md-3 mb-3">
          <h2 className="fw-bold text-primary">4.9 ★</h2>
          <p className="text-muted">Customer Rating</p>
        </div>
      </div>
    </section>
  );
}

export default Hero;