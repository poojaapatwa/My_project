import React from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

const featuredData = [
  {
    id: 1,
    name: "Grand Palace Marriage Hall",
    city: "Hadapsar, Pune",
    capacity: 500,
    price: "75,000",
    rating: 4.9,
    image: "/images/venue1.png",
    badge: "Popular",
  },
  {
    id: 2,
    name: "Royal Banquet & Lawn",
    city: "Andheri, Mumbai",
    capacity: 300,
    price: "60,000",
    rating: 4.8,
    image: "/images/venue2.png",
    badge: "Top Rated",
  },
  {
    id: 3,
    name: "Emerald Event Resort",
    city: "Vesu, Surat",
    capacity: 750,
    price: "95,000",
    rating: 4.95,
    image: "/images/venue3.png",
    badge: "Luxury",
  },
];

function FeaturedVenues() {
  const navigate = useNavigate();
  const reduxUser = useSelector((state) => state.auth?.user);
  const reduxIsLoggedIn = useSelector((state) => state.auth?.isLoggedIn);

  const getStoredUser = () => {
    try {
      const raw = localStorage.getItem("user");
      if (!raw || raw === "null" || raw === "undefined") return null;
      const parsed = JSON.parse(raw);
      return parsed && (parsed.userid || parsed.username || parsed.id) ? parsed : null;
    } catch (e) {
      return null;
    }
  };

  const storedUser = getStoredUser();
  const token = localStorage.getItem("token");
  const hasToken = !!(token && token !== "null" && token !== "undefined");
  const currentUser = (reduxUser && (reduxUser.userid || reduxUser.username)) ? reduxUser : storedUser;

  const isLoggedIn = !!(reduxIsLoggedIn && currentUser) || !!(hasToken || currentUser);

  const handleVenueClick = () => {
    if (isLoggedIn) {
      navigate("/user/booknewvenue");
    } else {
      navigate("/login");
    }
  };

  return (
    <section className="container py-5">
      <div className="d-flex justify-content-between align-items-end mb-4">
        <div>
          <span className="badge bg-primary-subtle text-primary px-3 py-2 rounded-pill fw-semibold mb-2">
            ⭐ Handpicked Locations
          </span>
          <h2 className="fw-bold text-dark m-0">Featured Venues</h2>
        </div>
        <button onClick={handleVenueClick} className="btn btn-outline-primary rounded-pill px-4 fw-semibold">
          View All Venues <i className="bi bi-arrow-right ms-1"></i>
        </button>
      </div>

      <div className="row g-4">
        {featuredData.map((venue) => (
          <div className="col-md-4" key={venue.id}>
            <div className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden bg-white">
              <div className="position-relative">
                <img
                  src={venue.image}
                  alt={venue.name}
                  className="card-img-top"
                  style={{ height: "220px", objectFit: "cover" }}
                />
                <span className="position-absolute top-0 start-0 m-3 badge bg-primary px-3 py-2 rounded-pill shadow-sm">
                  {venue.badge}
                </span>
                <span className="position-absolute bottom-0 end-0 m-3 badge bg-dark bg-opacity-75 text-white px-3 py-2 rounded-pill">
                  ⭐ {venue.rating}
                </span>
              </div>
              <div className="card-body p-4 d-flex flex-column justify-content-between">
                <div>
                  <h5 className="fw-bold text-dark mb-1">{venue.name}</h5>
                  <p className="text-muted small mb-3">
                    <i className="bi bi-geo-alt-fill text-danger me-1"></i>
                    {venue.city}
                  </p>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span className="badge bg-light text-dark border">
                      <i className="bi bi-people me-1"></i> {venue.capacity} Guests
                    </span>
                    <span className="fw-bold text-primary fs-5">₹{venue.price}/day</span>
                  </div>
                </div>
                <button onClick={handleVenueClick} className="btn btn-primary rounded-pill w-100 fw-semibold">
                  Book Venue
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default FeaturedVenues;
