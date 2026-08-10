import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { getAllVenues } from "../services/venueService";
import { createBooking } from "../services/bookingApi";
import { getStates, getCities, processPayment } from "../services/userApi";
import { getVenueImage, handleImageError } from "../utils/imageUtils";

import VenueCompareModal from "../components/VenueCompareModal";
import CartDrawer, {
  DECORATION_PACKAGES,
  CATERING_PACKAGES,
  PHOTOGRAPHY_PACKAGES,
} from "../components/CartDrawer";

const BookNewVenue = () => {
  const navigate = useNavigate();
  const reduxUser = useSelector((state) => state.auth.user);
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const currentUser = reduxUser || storedUser;

  const [venues, setVenues] = useState([]);
  const [statesList, setStatesList] = useState([]);
  const [citiesList, setCitiesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search & Filter Toolbar States
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedState, setSelectedState] = useState("ALL");
  const [selectedCity, setSelectedCity] = useState("ALL");
  const [searchDate, setSearchDate] = useState("");
  const [searchSlot, setSearchSlot] = useState("ALL");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("recommended");

  // Venue Comparison State
  const [compareList, setCompareList] = useState([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  // Event Cart State
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Individual Booking & Payment Modal States
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [bookingStep, setBookingStep] = useState(1); // 1: Details & Packages, 2: Payment Gateway, 3: Success
  const [bookingDate, setBookingDate] = useState("");
  const [slotId, setSlotId] = useState(1);

  // Package Selections for Individual Booking
  const [selectedDec, setSelectedDec] = useState(DECORATION_PACKAGES[0]);
  const [selectedCat, setSelectedCat] = useState(CATERING_PACKAGES[0]);
  const [selectedPhoto, setSelectedPhoto] = useState(PHOTOGRAPHY_PACKAGES[0]);

  // Payment Form States
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [cardOrUpiInput, setCardOrUpiInput] = useState("");
  const [transactionRef, setTransactionRef] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState(null);

  // Cart Batch Checkout Payload State
  const [cartCheckoutData, setCartCheckoutData] = useState(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [venueRes, statesRes, citiesRes] = await Promise.all([
        getAllVenues().catch(() => ({ data: [] })),
        getStates().catch(() => ({ data: [] })),
        getCities().catch(() => ({ data: [] })),
      ]);

      setVenues(venueRes.data || []);
      setStatesList(statesRes.data || []);
      setCitiesList(citiesRes.data || []);
    } catch (err) {
      console.error("Error fetching initial venue data:", err);
      setError("Failed to load venues. Please verify backend services.");
    } finally {
      setLoading(false);
    }
  };

  // Filter cities according to selected state
  const availableCitiesForState = citiesList.filter((city) => {
    if (selectedState === "ALL") return true;
    return String(city.stateid) === String(selectedState);
  });

  const cityOptions = Array.from(
    new Set(
      availableCitiesForState.map((c) => c.cityname).concat(
        venues.map((v) => v.cityName).filter((c) => c && c !== "Unknown")
      )
    )
  );

  // Filter and sort logic
  const filteredVenues = venues
    .filter((v) => {
      const matchSearch =
        !searchTerm ||
        v.venuename?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.cityName?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchState =
        selectedState === "ALL" ||
        String(v.stateid) === String(selectedState) ||
        (v.stateName && statesList.find((s) => String(s.stateid) === String(selectedState))?.statename === v.stateName);

      const matchCity = selectedCity === "ALL" || v.cityName === selectedCity;
      const matchPrice = maxPrice ? (v.priceperday || 0) <= Number(maxPrice) : true;

      return matchSearch && matchState && matchCity && matchPrice;
    })
    .sort((a, b) => {
      if (sortBy === "priceAsc") return (a.priceperday || 0) - (b.priceperday || 0);
      if (sortBy === "priceDesc") return (b.priceperday || 0) - (a.priceperday || 0);
      if (sortBy === "capacityDesc") return (b.capacity || 0) - (a.capacity || 0);
      if (sortBy === "nameAsc") return (a.venuename || "").localeCompare(b.venuename || "");
      return 0;
    });

  // Comparison handlers
  const toggleCompareVenue = (venue) => {
    if (compareList.some((v) => v.venueid === venue.venueid)) {
      setCompareList(compareList.filter((v) => v.venueid !== venue.venueid));
    } else {
      if (compareList.length >= 4) {
        alert("You can compare up to 4 venues at a time.");
        return;
      }
      setCompareList([...compareList, venue]);
    }
  };

  // Cart handlers
  const addToCart = (venue) => {
    if (!cartItems.some((item) => item.venueid === venue.venueid)) {
      setCartItems([...cartItems, venue]);
    }
    setIsCartOpen(true);
  };

  const removeFromCart = (venueId) => {
    setCartItems(cartItems.filter((item) => item.venueid !== venueId));
  };

  // Open Direct Booking Modal for a venue
  const openBookingModal = (venue) => {
    setSelectedVenue(venue);
    setCartCheckoutData(null);
    setBookingStep(1);
    setBookingDate(searchDate || "");
    setSlotId(searchSlot !== "ALL" ? searchSlot : 1);
    setSelectedDec(DECORATION_PACKAGES[0]);
    setSelectedCat(CATERING_PACKAGES[0]);
    setSelectedPhoto(PHOTOGRAPHY_PACKAGES[0]);
    setPaymentMethod("UPI");
    setCardOrUpiInput("");
    setBookingError(null);
  };

  // Open Checkout for entire Cart
  const handleCheckoutCartData = (cartData) => {
    setIsCartOpen(false);
    setCartCheckoutData(cartData);
    setSelectedVenue(cartData.cartItems[0]); // Primary reference venue
    setBookingStep(2); // Jump directly to Payment Step for Cart
    setPaymentMethod("UPI");
    setBookingError(null);
  };

  // Financial Calculations for Individual Booking Modal
  const venueRate = selectedVenue?.priceperday || 0;
  // Service-package pricing is not persisted in the current database contract.
  // Keep the booking total limited to the amount the backend can authoritatively verify.
  const servicesTotal = 0;
  const subtotalBeforeGst = venueRate + servicesTotal;
  const gstAmount = subtotalBeforeGst * 0.18;
  const grandTotalPayable = subtotalBeforeGst + gstAmount;

  // Actual Total depending on direct vs cart checkout
  const finalTotalAmount = cartCheckoutData ? cartCheckoutData.grandTotal : grandTotalPayable;

  const handleProceedToPayment = (e) => {
    e.preventDefault();
    if (!bookingDate) {
      setBookingError("Please select an event booking date.");
      return;
    }
    setBookingError(null);
    setBookingStep(2);
  };

  const handleFinalPaymentSubmit = async (e) => {
    e.preventDefault();
    const userId = currentUser?.userid || currentUser?.id || currentUser?.userId;

    if (!userId) {
      setBookingError("Your session has expired. Please log in before making a booking.");
      return;
    }

    try {
      setBookingLoading(true);
      setBookingError(null);

      if (cartCheckoutData) {
        // Process all items in Cart
        for (const item of cartCheckoutData.cartItems) {
          const payload = {
            venueid: item.venueid,
            userid: userId,
            bookingdate: searchDate || todayStr,
            slotid: 1,
            bookingstatus: true,
          };
          const bRes = await createBooking(payload);
          const bookingId = bRes.data?.bookingid || bRes.data?.id;

          const payment = await processPayment({
            bookingid: bookingId,
            userid: userId,
            totalamount: item.priceperday * 1.18,
            paymentdate: todayStr,
          });
          setTransactionRef(`PAY-${payment.data?.paymentid ?? bookingId}`);
        }
        setCartItems([]); // Clear cart after successful checkout
      } else {
        // Individual Booking process
        const bookingPayload = {
          venueid: selectedVenue.venueid,
          userid: userId,
          bookingdate: bookingDate,
          slotid: Number(slotId) || 1,
          bookingstatus: true,
        };
        const bookingRes = await createBooking(bookingPayload);
        const bookingId = bookingRes.data?.bookingid || bookingRes.data?.id;

        const payment = await processPayment({
          bookingid: bookingId,
          userid: userId,
          totalamount: finalTotalAmount,
          paymentdate: todayStr,
        });
        setTransactionRef(`PAY-${payment.data?.paymentid ?? bookingId}`);
      }
      setBookingStep(3); // Success step
    } catch (err) {
      console.error("Booking submission error:", err);
      setBookingError(
        err.response?.data?.message || "Failed to process booking & payment. Please try again."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <div className="container-fluid py-2">
      {/* Top Banner Header with Cart Trigger */}
      <div className="bg-gradient bg-primary text-white p-4 rounded-3 shadow-sm mb-4">
        <div className="row align-items-center">
          <div className="col-md-7">
            <h2 className="fw-bold mb-0 d-flex align-items-center gap-2">
              <i className="bi bi-building-add"></i> Book a Venue
            </h2>
          </div>

          <div className="col-md-5 text-md-end mt-3 mt-md-0 d-flex align-items-center justify-content-md-end gap-2">
            <button
              className="btn btn-light text-primary fw-bold rounded-pill px-3 py-2 shadow-sm d-flex align-items-center gap-2"
              onClick={() => setIsCartOpen(true)}
            >
              <i className="bi bi-cart3 fs-5"></i> Event Cart
              <span className="badge bg-danger text-white rounded-pill px-2 py-1 fs-6">
                {cartItems.length}
              </span>
            </button>

            <span className="badge bg-white text-primary fs-6 px-3 py-2 rounded-pill shadow-sm">
              <i className="bi bi-geo-alt-fill text-danger me-1"></i> {filteredVenues.length} Venues
            </span>
          </div>
        </div>
      </div>

      {/* Comprehensive Search & Filter Toolbar */}
      <div className="card border-0 shadow-sm rounded-3 mb-4">
        <div className="card-body p-3">
          <div className="row g-3">
            {/* Search Input */}
            <div className="col-lg-3 col-md-6">
              <label className="form-label small fw-bold text-muted mb-1">Search Keywords</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <i className="bi bi-search text-muted"></i>
                </span>
                <input
                  type="text"
                  className="form-control bg-light border-start-0 ps-0"
                  placeholder="Venue name, location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* State Filter */}
            <div className="col-lg-2 col-md-6">
              <label className="form-label small fw-bold text-muted mb-1">State</label>
              <select
                className="form-select bg-light"
                value={selectedState}
                onChange={(e) => {
                  setSelectedState(e.target.value);
                  setSelectedCity("ALL");
                }}
              >
                <option value="ALL">All States</option>
                {statesList.map((st) => (
                  <option key={st.stateid} value={st.stateid}>
                    {st.statename}
                  </option>
                ))}
              </select>
            </div>

            {/* City Filter */}
            <div className="col-lg-2 col-md-6">
              <label className="form-label small fw-bold text-muted mb-1">City</label>
              <select
                className="form-select bg-light"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
              >
                <option value="ALL">All Cities</option>
                {cityOptions.map((cityName) => (
                  <option key={cityName} value={cityName}>
                    {cityName}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Search */}
            <div className="col-lg-2 col-md-6">
              <label className="form-label small fw-bold text-muted mb-1">Event Date</label>
              <input
                type="date"
                className="form-control bg-light"
                min={todayStr}
                value={searchDate}
                onChange={(e) => setSearchDate(e.target.value)}
              />
            </div>

            {/* Time Slot Search */}
            <div className="col-lg-3 col-md-6">
              <label className="form-label small fw-bold text-muted mb-1">Time Slot</label>
              <select
                className="form-select bg-light"
                value={searchSlot}
                onChange={(e) => setSearchSlot(e.target.value)}
              >
                <option value="ALL">All Slots (Full / Morning / Evening)</option>
                <option value="1">Full Day (9:00 AM - 10:00 PM)</option>
                <option value="2">Morning Slot (9:00 AM - 3:00 PM)</option>
                <option value="3">Evening Slot (4:00 PM - 10:00 PM)</option>
              </select>
            </div>
          </div>

          {/* Secondary Controls Bar */}
          <div className="row g-3 align-items-center mt-2 pt-2 border-top">
            <div className="col-md-4 col-lg-3">
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-light">Max Budget (₹/day)</span>
                <input
                  type="number"
                  className="form-control"
                  placeholder="e.g. 50000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>
            </div>

            <div className="col-md-4 col-lg-3">
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-light">Sort By</span>
                <select
                  className="form-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="recommended">Recommended</option>
                  <option value="priceAsc">Price: Low to High</option>
                  <option value="priceDesc">Price: High to Low</option>
                  <option value="capacityDesc">Capacity: High to Low</option>
                  <option value="nameAsc">Name: A to Z</option>
                </select>
              </div>
            </div>

            <div className="col-md-4 col-lg-6 text-md-end">
              <button
                className="btn btn-sm btn-outline-secondary rounded-pill me-2"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedState("ALL");
                  setSelectedCity("ALL");
                  setSearchDate("");
                  setSearchSlot("ALL");
                  setMaxPrice("");
                  setSortBy("recommended");
                }}
              >
                <i className="bi bi-arrow-counterclockwise me-1"></i> Reset Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" style={{ width: "3rem", height: "3rem" }}>
            <span className="visually-hidden">Loading venues...</span>
          </div>
          <p className="mt-3 text-muted fw-semibold">Fetching venue listings & location metadata...</p>
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="alert alert-danger d-flex align-items-center rounded-3 shadow-sm" role="alert">
          <i className="bi bi-exclamation-triangle-fill fs-4 me-3"></i>
          <div>
            <h6 className="fw-bold mb-1">Error Loading Venues</h6>
            <span>{error}</span>
            <button className="btn btn-sm btn-outline-danger ms-3" onClick={fetchInitialData}>
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredVenues.length === 0 && (
        <div className="text-center py-5 bg-white rounded-3 shadow-sm">
          <i className="bi bi-building-x text-muted" style={{ fontSize: "3.5rem" }}></i>
          <h5 className="fw-bold mt-3 text-dark">No Venues Found</h5>
          <p className="text-muted">No venues match your current state, city, price, or date criteria.</p>
          <button
            className="btn btn-outline-primary rounded-pill px-4"
            onClick={() => {
              setSearchTerm("");
              setSelectedState("ALL");
              setSelectedCity("ALL");
              setSearchDate("");
              setSearchSlot("ALL");
              setMaxPrice("");
            }}
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* Venue Cards Grid */}
      {!loading && !error && filteredVenues.length > 0 && (
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4 mb-5">
          {filteredVenues.map((venue) => {
            const cardBasePrice = venue.priceperday || 0;
            const cardGst = cardBasePrice * 0.18;
            const cardTotal = cardBasePrice + cardGst;
            const isComparing = compareList.some((v) => v.venueid === venue.venueid);
            const inCart = cartItems.some((v) => v.venueid === venue.venueid);

            return (
              <div className="col" key={venue.venueid}>
                <div className="card h-100 border-0 shadow-sm rounded-3 overflow-hidden transition-all hover-shadow">
                  {/* Venue Image / Fallback Cover */}
                  <div className="position-relative bg-light" style={{ height: "210px" }}>
                    <img
                      src={getVenueImage(venue.imageurl, venue.venueid)}
                      alt={venue.venuename}
                      className="w-100 h-100 object-fit-cover"
                      onError={(e) => handleImageError(e, venue.venueid)}
                    />

                    {/* Location Badge */}
                    <span className="position-absolute top-0 start-0 m-3 badge bg-dark bg-opacity-75 text-white px-3 py-2 rounded-pill shadow-sm">
                      <i className="bi bi-geo-alt-fill me-1 text-warning"></i>
                      {venue.cityName || "Venue"}
                      {venue.stateName ? `, ${venue.stateName}` : ""}
                    </span>

                    {/* Dimensions Badge */}
                    <span className="position-absolute top-0 end-0 m-3 badge bg-info text-dark px-3 py-2 rounded-pill shadow-sm">
                      <i className="bi bi-bounding-box-squares me-1"></i>
                      {venue.dimensions || `${(venue.capacity || 200) * 15} sq. ft.`}
                    </span>

                    {/* Price Badge */}
                    <span className="position-absolute bottom-0 end-0 m-3 badge bg-primary fs-6 px-3 py-2 rounded-pill shadow">
                      ₹{cardBasePrice.toLocaleString("en-IN")}{" "}
                      <small className="fw-normal">+ GST</small>
                    </span>
                  </div>

                  {/* Card Content */}
                  <div className="card-body d-flex flex-column p-4">
                    <h5 className="fw-bold text-dark mb-1 text-truncate" title={venue.venuename}>
                      {venue.venuename}
                    </h5>

                    <p className="text-muted small mb-3 text-truncate" title={venue.address}>
                      <i className="bi bi-geo-alt me-1 text-primary"></i>
                      {venue.address || "Address not provided"}
                    </p>

                    {/* Highlights & Dimensions Row */}
                    <div className="row g-2 mb-3 bg-light p-2 rounded-3 text-secondary small text-center">
                      <div className="col-6 border-end">
                        <i className="bi bi-people-fill text-primary me-1"></i>
                        Capacity: <strong>{venue.capacity || "N/A"}</strong>
                      </div>
                      <div className="col-6">
                        <i className="bi bi-aspect-ratio text-info me-1"></i>
                        Size: <strong>{venue.dimensions || `${(venue.capacity || 200) * 15} sq ft`}</strong>
                      </div>
                    </div>

                    {/* Compare Checkbox bar */}
                    <div className="d-flex justify-content-between align-items-center mb-3 bg-light p-2 rounded-2">
                      <div className="form-check m-0">
                        <input
                          className="form-check-input cursor-pointer"
                          type="checkbox"
                          id={`chk-compare-${venue.venueid}`}
                          checked={isComparing}
                          onChange={() => toggleCompareVenue(venue)}
                        />
                        <label
                          className="form-check-label small fw-semibold text-dark cursor-pointer"
                          htmlFor={`chk-compare-${venue.venueid}`}
                        >
                          Compare Venue
                        </label>
                      </div>
                      <span className="text-muted small">Total: <strong>₹{cardTotal.toLocaleString("en-IN")}</strong></span>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-auto pt-2 border-top d-flex align-items-center justify-content-between gap-2">
                      <button
                        className={`btn btn-sm ${inCart ? "btn-success" : "btn-outline-primary"} rounded-pill px-3 fw-semibold`}
                        onClick={() => addToCart(venue)}
                      >
                        <i className={`bi ${inCart ? "bi-cart-check-fill" : "bi-cart-plus"} me-1`}></i>
                        {inCart ? "In Cart" : "Add to Cart"}
                      </button>

                      <button
                        className="btn btn-sm btn-primary rounded-pill px-3 fw-semibold d-flex align-items-center gap-1"
                        onClick={() => openBookingModal(venue)}
                      >
                        <i className="bi bi-calendar-check"></i> Book Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Sticky Bottom Comparison Floating Bar */}
      {compareList.length > 0 && (
        <div
          className="position-fixed bottom-0 start-50 translate-middle-x mb-4 bg-dark text-white p-3 rounded-4 shadow-lg d-flex align-items-center gap-3 border border-secondary"
          style={{ zIndex: 1040, minWidth: "320px", maxWidth: "90vw" }}
        >
          <div className="d-flex align-items-center gap-2">
            <span className="badge bg-warning text-dark rounded-circle p-2 fs-6">
              {compareList.length}
            </span>
            <div className="small">
              <div className="fw-bold">Venues Selected for Comparison</div>
              <div className="text-white-50 small">Compare dimensions, pricing & capacity side-by-side.</div>
            </div>
          </div>

          <button
            className="btn btn-warning rounded-pill px-4 fw-bold ms-auto"
            onClick={() => setIsCompareModalOpen(true)}
          >
            Compare Now <i className="bi bi-layout-split ms-1"></i>
          </button>

          <button
            className="btn btn-sm btn-outline-light rounded-circle"
            onClick={() => setCompareList([])}
            title="Clear Comparison"
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>
      )}

      {/* Side-by-side Venue Comparison Modal */}
      {isCompareModalOpen && (
        <VenueCompareModal
          compareVenues={compareList}
          onClose={() => setIsCompareModalOpen(false)}
          onSelectVenueForBooking={(v) => openBookingModal(v)}
        />
      )}

      {/* Slide-Over Event Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onRemoveFromCart={removeFromCart}
        onCheckoutCart={handleCheckoutCartData}
      />

      {/* Direct Booking & Payment Modal */}
      {selectedVenue && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.6)", zIndex: 1050 }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 shadow-lg rounded-3 overflow-hidden">
              {/* Modal Header */}
              <div className="modal-header bg-primary text-white p-3">
                <h5 className="modal-title fw-bold d-flex align-items-center gap-2">
                  <i className="bi bi-shield-check"></i> Reserve & Pay: {selectedVenue.venuename}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => {
                    setSelectedVenue(null);
                    setCartCheckoutData(null);
                  }}
                ></button>
              </div>

              {/* Modal Body */}
              <div className="modal-body p-4">
                {/* Stepper */}
                <div className="d-flex justify-content-center mb-4">
                  <div className="d-flex align-items-center gap-2">
                    <span className={`badge rounded-circle p-2 ${bookingStep >= 1 ? "bg-primary" : "bg-secondary"}`}>1</span>
                    <span className={`fw-semibold ${bookingStep >= 1 ? "text-primary" : "text-muted"}`}>Details & Add-ons</span>
                    <span className="text-muted">——</span>
                    <span className={`badge rounded-circle p-2 ${bookingStep >= 2 ? "bg-primary" : "bg-secondary"}`}>2</span>
                    <span className={`fw-semibold ${bookingStep >= 2 ? "text-primary" : "text-muted"}`}>Online Payment</span>
                    <span className="text-muted">——</span>
                    <span className={`badge rounded-circle p-2 ${bookingStep === 3 ? "bg-success" : "bg-secondary"}`}>3</span>
                    <span className={`fw-semibold ${bookingStep === 3 ? "text-success" : "text-muted"}`}>Confirmation</span>
                  </div>
                </div>

                {bookingError && (
                  <div className="alert alert-danger rounded-3 py-2 px-3 mb-3 small" role="alert">
                    <i className="bi bi-exclamation-circle me-2"></i>
                    {bookingError}
                  </div>
                )}

                {/* STEP 1: Venue Details & Add-on Packages */}
                {bookingStep === 1 && !cartCheckoutData && (
                  <form onSubmit={handleProceedToPayment}>
                    <div className="bg-light p-3 rounded-3 mb-3 border">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <h6 className="fw-bold text-dark m-0">{selectedVenue.venuename}</h6>
                        <span className="badge bg-info text-dark">
                          <i className="bi bi-bounding-box-squares me-1"></i>
                          {selectedVenue.dimensions || `${(selectedVenue.capacity || 200) * 15} sq. ft.`}
                        </span>
                      </div>
                      <p className="text-muted small m-0">
                        <i className="bi bi-geo-alt me-1"></i>
                        {selectedVenue.address || selectedVenue.cityName}
                        {selectedVenue.stateName ? `, ${selectedVenue.stateName}` : ""}
                      </p>
                    </div>

                    <div className="row g-3 mb-3">
                      <div className="col-md-6">
                        <label className="form-label fw-semibold text-dark">
                          Event Date <span className="text-danger">*</span>
                        </label>
                        <input
                          type="date"
                          className="form-control"
                          min={todayStr}
                          value={bookingDate}
                          onChange={(e) => setBookingDate(e.target.value)}
                          required
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label fw-semibold text-dark">Time Slot</label>
                        <select
                          className="form-select"
                          value={slotId}
                          onChange={(e) => setSlotId(e.target.value)}
                        >
                          <option value="1">Full Day (9:00 AM - 10:00 PM)</option>
                          <option value="2">Morning Slot (9:00 AM - 3:00 PM)</option>
                          <option value="3">Evening Slot (4:00 PM - 10:00 PM)</option>
                        </select>
                      </div>
                    </div>

                    {/* Add-on Packages Customization */}
                    <div className="bg-light p-3 rounded-3 border mb-3">
                      <h6 className="fw-bold text-dark mb-3 small d-flex align-items-center gap-1">
                        <i className="bi bi-magic text-warning"></i> Select Optional Add-on Service Packages:
                      </h6>

                      <div className="row g-3">
                        <div className="col-md-4">
                          <label className="form-label small fw-semibold text-secondary mb-1">
                            <i className="bi bi-flower1 text-danger me-1"></i> Decoration
                          </label>
                          <select
                            className="form-select form-select-sm"
                            value={selectedDec.id}
                            onChange={(e) =>
                              setSelectedDec(
                                DECORATION_PACKAGES.find((p) => p.id === e.target.value)
                              )
                            }
                          >
                            {DECORATION_PACKAGES.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} {p.price > 0 ? `(+₹${p.price.toLocaleString("en-IN")})` : "(Free)"}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="col-md-4">
                          <label className="form-label small fw-semibold text-secondary mb-1">
                            <i className="bi bi-egg-fried text-success me-1"></i> Catering
                          </label>
                          <select
                            className="form-select form-select-sm"
                            value={selectedCat.id}
                            onChange={(e) =>
                              setSelectedCat(
                                CATERING_PACKAGES.find((p) => p.id === e.target.value)
                              )
                            }
                          >
                            {CATERING_PACKAGES.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} {p.price > 0 ? `(+₹${p.price.toLocaleString("en-IN")})` : "(Free)"}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="col-md-4">
                          <label className="form-label small fw-semibold text-secondary mb-1">
                            <i className="bi bi-camera text-info me-1"></i> Photography
                          </label>
                          <select
                            className="form-select form-select-sm"
                            value={selectedPhoto.id}
                            onChange={(e) =>
                              setSelectedPhoto(
                                PHOTOGRAPHY_PACKAGES.find((p) => p.id === e.target.value)
                              )
                            }
                          >
                            {PHOTOGRAPHY_PACKAGES.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} {p.price > 0 ? `(+₹${p.price.toLocaleString("en-IN")})` : "(Free)"}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Consolidated Financial Summary with 18% GST */}
                    <div className="border rounded-3 p-3 bg-white mb-4">
                      <h6 className="fw-bold text-dark mb-3 border-bottom pb-2">
                        <i className="bi bi-receipt me-1 text-primary"></i> Consolidated Price Breakdown
                      </h6>
                      <div className="d-flex justify-content-between py-1 text-muted small">
                        <span>Venue Base Price (Per Day):</span>
                        <span>₹{venueRate.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="small text-muted py-1">
                        Optional service packages are requests only; the vendor will provide a separate quote.
                      </div>
                      <div className="d-flex justify-content-between py-1 text-muted small">
                        <span>GST Tax (18%):</span>
                        <span>₹{gstAmount.toLocaleString("en-IN")}</span>
                      </div>
                      <hr className="my-2" />
                      <div className="d-flex justify-content-between fw-bold text-dark fs-6">
                        <span>Grand Total Payable:</span>
                        <span className="text-primary">₹{grandTotalPayable.toLocaleString("en-IN")}</span>
                      </div>
                    </div>

                    <div className="d-flex justify-content-end gap-2 pt-2 border-top">
                      <button
                        type="button"
                        className="btn btn-light rounded-pill px-4"
                        onClick={() => setSelectedVenue(null)}
                      >
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-primary rounded-pill px-4 fw-semibold">
                        Proceed to Payment <i className="bi bi-arrow-right ms-1"></i>
                      </button>
                    </div>
                  </form>
                )}

                {/* STEP 2: Online Payment Gateway Simulation */}
                {bookingStep === 2 && (
                  <form onSubmit={handleFinalPaymentSubmit}>
                    <div className="alert alert-primary py-2 px-3 mb-3 small d-flex justify-content-between align-items-center">
                      <span>Total Amount to Pay (incl. 18% GST):</span>
                      <strong className="fs-6">₹{finalTotalAmount.toLocaleString("en-IN")}</strong>
                    </div>

                    <h6 className="fw-bold text-dark mb-3">Select Payment Gateway Method</h6>

                    <div className="row g-3 mb-3">
                      <div className="col-6 col-md-3">
                        <div
                          className={`card p-3 text-center cursor-pointer border ${paymentMethod === "UPI" ? "border-primary bg-primary-subtle" : ""}`}
                          onClick={() => setPaymentMethod("UPI")}
                          style={{ cursor: "pointer" }}
                        >
                          <i className="bi bi-qr-code-scan fs-3 text-primary mb-1"></i>
                          <span className="fw-semibold small">UPI / QR</span>
                        </div>
                      </div>
                      <div className="col-6 col-md-3">
                        <div
                          className={`card p-3 text-center cursor-pointer border ${paymentMethod === "CARD" ? "border-primary bg-primary-subtle" : ""}`}
                          onClick={() => setPaymentMethod("CARD")}
                          style={{ cursor: "pointer" }}
                        >
                          <i className="bi bi-credit-card-2-front fs-3 text-primary mb-1"></i>
                          <span className="fw-semibold small">Card</span>
                        </div>
                      </div>
                      <div className="col-6 col-md-3">
                        <div
                          className={`card p-3 text-center cursor-pointer border ${paymentMethod === "NETBANKING" ? "border-primary bg-primary-subtle" : ""}`}
                          onClick={() => setPaymentMethod("NETBANKING")}
                          style={{ cursor: "pointer" }}
                        >
                          <i className="bi bi-bank fs-3 text-primary mb-1"></i>
                          <span className="fw-semibold small">NetBanking</span>
                        </div>
                      </div>
                      <div className="col-6 col-md-3">
                        <div
                          className={`card p-3 text-center cursor-pointer border ${paymentMethod === "CASH" ? "border-primary bg-primary-subtle" : ""}`}
                          onClick={() => setPaymentMethod("CASH")}
                          style={{ cursor: "pointer" }}
                        >
                          <i className="bi bi-cash-stack fs-3 text-primary mb-1"></i>
                          <span className="fw-semibold small">Pay at Venue</span>
                        </div>
                      </div>
                    </div>

                    {/* Payment Inputs */}
                    {paymentMethod === "UPI" && (
                      <div className="p-3 bg-light rounded-3 border mb-4 text-center">
                        <p className="small text-muted mb-2">Scan QR code or enter VPA ID:</p>
                        <input
                          type="text"
                          className="form-control text-center mx-auto"
                          style={{ maxWidth: "300px" }}
                          placeholder="username@upi"
                          value={cardOrUpiInput}
                          onChange={(e) => setCardOrUpiInput(e.target.value)}
                        />
                      </div>
                    )}

                    {paymentMethod === "CARD" && (
                      <div className="p-3 bg-light rounded-3 border mb-4">
                        <div className="row g-2">
                          <div className="col-12">
                            <input type="text" className="form-control" placeholder="Card Number (16 digits)" />
                          </div>
                          <div className="col-6">
                            <input type="text" className="form-control" placeholder="MM/YY" />
                          </div>
                          <div className="col-6">
                            <input type="password" className="form-control" maxLength="3" placeholder="CVV" />
                          </div>
                        </div>
                      </div>
                    )}

                    {paymentMethod === "NETBANKING" && (
                      <div className="p-3 bg-light rounded-3 border mb-4">
                        <select className="form-select">
                          <option>Select Your Bank</option>
                          <option>State Bank of India</option>
                          <option>HDFC Bank</option>
                          <option>ICICI Bank</option>
                          <option>Axis Bank</option>
                        </select>
                      </div>
                    )}

                    {paymentMethod === "CASH" && (
                      <div className="p-3 bg-light rounded-3 border mb-4 text-muted small">
                        <i className="bi bi-info-circle me-1 text-primary"></i>
                        Pay total amount at venue desk before the event starts.
                      </div>
                    )}

                    <div className="d-flex justify-content-between pt-2 border-top">
                      <button
                        type="button"
                        className="btn btn-light rounded-pill px-4"
                        onClick={() => (cartCheckoutData ? setSelectedVenue(null) : setBookingStep(1))}
                      >
                        <i className="bi bi-arrow-left me-1"></i> Back
                      </button>
                      <button
                        type="submit"
                        className="btn btn-success rounded-pill px-4 fw-semibold"
                        disabled={bookingLoading}
                      >
                        {bookingLoading ? (
                          <>
                            <span
                              className="spinner-border spinner-border-sm me-2"
                              role="status"
                            ></span>
                            Processing Payment...
                          </>
                        ) : (
                          `Pay ₹${finalTotalAmount.toLocaleString("en-IN")} & Confirm`
                        )}
                      </button>
                    </div>
                  </form>
                )}

                {/* STEP 3: Booking & Payment Confirmation */}
                {bookingStep === 3 && (
                  <div className="text-center py-4">
                    <div className="mb-3">
                      <i className="bi bi-patch-check-fill text-success" style={{ fontSize: "4.5rem" }}></i>
                    </div>
                    <h4 className="fw-bold text-dark mb-1">Booking & Payment Confirmed!</h4>
                    <p className="text-muted small mb-4">
                      Transaction Reference: <strong className="text-dark">{transactionRef}</strong>
                    </p>

                    <div className="bg-light p-3 rounded-3 text-start mb-4 border mx-auto" style={{ maxWidth: "450px" }}>
                      <div className="d-flex justify-content-between py-1 small">
                        <span className="text-muted">Booking Reference:</span>
                        <strong className="text-dark">{selectedVenue?.venuename}</strong>
                      </div>
                      <div className="d-flex justify-content-between py-1 small">
                        <span className="text-muted">Total Paid (incl. GST):</span>
                        <strong className="text-success">₹{finalTotalAmount.toLocaleString("en-IN")}</strong>
                      </div>
                      <div className="d-flex justify-content-between py-1 small">
                        <span className="text-muted">Payment Status:</span>
                        <span className="badge bg-success">PAID & CONFIRMED</span>
                      </div>
                    </div>

                    <div className="d-flex justify-content-center gap-3">
                      <button
                        className="btn btn-outline-secondary rounded-pill px-4"
                        onClick={() => {
                          setSelectedVenue(null);
                          setCartCheckoutData(null);
                        }}
                      >
                        Close
                      </button>
                      <button
                        className="btn btn-primary rounded-pill px-4"
                        onClick={() => navigate("/user/bookings")}
                      >
                        View My Bookings
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookNewVenue;
