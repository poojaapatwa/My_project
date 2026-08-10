import React, { useState } from "react";

const DECORATION_PACKAGES = [
  { id: "dec_none", name: "No Decoration Add-on", price: 0 },
  { id: "dec_basic", name: "Basic Floral Stage Decor", price: 12000 },
  { id: "dec_royal", name: "Royal Floral & Entrance Decor", price: 18000 },
  { id: "dec_grand", name: "Grand Theme & LED Lighting", price: 35000 },
];

const CATERING_PACKAGES = [
  { id: "cat_none", name: "No Catering Add-on", price: 0 },
  { id: "cat_trad", name: "Traditional Banquet Buffet", price: 15000 },
  { id: "cat_royal", name: "Royal Multi-Cuisine Feast", price: 25000 },
  { id: "cat_exec", name: "Executive Live Counters & Feast", price: 40000 },
];

const PHOTOGRAPHY_PACKAGES = [
  { id: "photo_none", name: "No Photography Add-on", price: 0 },
  { id: "photo_classic", name: "Classic Studio Photos & Album", price: 12000 },
  { id: "photo_candid", name: "HD Candid & Drone Cinematic Film", price: 20000 },
  { id: "photo_prem", name: "Premium Full Event Cinema & Album", price: 45000 },
];

const CartDrawer = ({ isOpen, onClose, cartItems, onRemoveFromCart, onCheckoutCart }) => {
  const [selectedPackages, setSelectedPackages] = useState({});

  if (!isOpen) return null;

  const handlePackageChange = (venueId, category, packageObj) => {
    setSelectedPackages((prev) => ({
      ...prev,
      [venueId]: {
        ...(prev[venueId] || {}),
        [category]: packageObj,
      },
    }));
  };

  // Calculate totals
  let venueSubtotal = 0;
  let servicesSubtotal = 0;

  cartItems.forEach((item) => {
    venueSubtotal += item.priceperday || 0;

    const decPrice = selectedPackages[item.venueid]?.decoration?.price || 0;
    const catPrice = selectedPackages[item.venueid]?.catering?.price || 0;
    const photoPrice = selectedPackages[item.venueid]?.photography?.price || 0;

    servicesSubtotal += decPrice + catPrice + photoPrice;
  });

  const combinedSubtotal = venueSubtotal + servicesSubtotal;
  const gstTax = combinedSubtotal * 0.18;
  const grandTotal = combinedSubtotal + gstTax;

  const handleProceedToPayment = () => {
    if (cartItems.length === 0) return;
    onCheckoutCart({
      cartItems,
      selectedPackages,
      combinedSubtotal,
      gstTax,
      grandTotal,
    });
  };

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1055 }}
    >
      <div className="modal-dialog modal-dialog-scrollable modal-lg ms-auto me-0 h-100 my-0 rounded-0">
        <div className="modal-content h-100 rounded-0 border-0 shadow-lg">
          {/* Header */}
          <div className="modal-header bg-primary text-white p-3 rounded-0">
            <h5 className="modal-title fw-bold d-flex align-items-center gap-2">
              <i className="bi bi-cart3"></i> Event Booking Cart ({cartItems.length})
            </h5>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={onClose}
            ></button>
          </div>

          {/* Body */}
          <div className="modal-body p-4">
            {cartItems.length === 0 ? (
              <div className="text-center py-5">
                <i className="bi bi-cart-x text-muted" style={{ fontSize: "3.5rem" }}></i>
                <h5 className="fw-bold mt-3 text-dark">Your Cart is Empty</h5>
                <p className="text-muted">Browse venues and click "Add to Cart" to build your event package.</p>
                <button className="btn btn-outline-primary rounded-pill px-4" onClick={onClose}>
                  Browse Venues
                </button>
              </div>
            ) : (
              <div>
                {cartItems.map((venue, idx) => {
                  const currentPackages = selectedPackages[venue.venueid] || {};
                  const dec = currentPackages.decoration || DECORATION_PACKAGES[0];
                  const cat = currentPackages.catering || CATERING_PACKAGES[0];
                  const photo = currentPackages.photography || PHOTOGRAPHY_PACKAGES[0];

                  const itemServicesCost = dec.price + cat.price + photo.price;
                  const itemSubtotal = (venue.priceperday || 0) + itemServicesCost;

                  return (
                    <div key={venue.venueid} className="card border-0 shadow-sm mb-4 rounded-3 overflow-hidden">
                      <div className="card-header bg-light d-flex justify-content-between align-items-center py-2 px-3">
                        <div className="fw-bold text-dark">
                          <span className="badge bg-primary me-2">#{idx + 1}</span>
                          {venue.venuename}
                        </div>
                        <button
                          className="btn btn-sm btn-outline-danger border-0 rounded-circle"
                          onClick={() => onRemoveFromCart(venue.venueid)}
                          title="Remove from Cart"
                        >
                          <i className="bi bi-trash fs-6"></i>
                        </button>
                      </div>

                      <div className="card-body p-3">
                        <div className="d-flex align-items-center justify-content-between mb-3 bg-white p-2 border rounded-2">
                          <div className="small">
                            <span className="text-muted">City:</span> <strong>{venue.cityName}</strong>
                            <span className="ms-3 text-muted">Dimensions:</span>{" "}
                            <strong>{venue.dimensions || `${(venue.capacity || 200) * 15} sq. ft.`}</strong>
                          </div>
                          <div className="fw-bold text-primary">
                            ₹{(venue.priceperday || 0).toLocaleString("en-IN")} <small className="fw-normal text-muted">/ day</small>
                          </div>
                        </div>

                        {/* Package Selection Accordion / Forms */}
                        <div className="p-3 bg-light rounded-3 border">
                          <h6 className="fw-bold text-dark mb-3 small d-flex align-items-center gap-1">
                            <i className="bi bi-magic text-warning"></i> Customize Add-on Service Packages:
                          </h6>

                          <div className="row g-2">
                            {/* Decoration */}
                            <div className="col-12">
                              <label className="form-label small fw-semibold text-secondary mb-1">
                                <i className="bi bi-flower1 me-1 text-danger"></i> Decoration Package
                              </label>
                              <select
                                className="form-select form-select-sm"
                                value={dec.id}
                                onChange={(e) =>
                                  handlePackageChange(
                                    venue.venueid,
                                    "decoration",
                                    DECORATION_PACKAGES.find((p) => p.id === e.target.value)
                                  )
                                }
                              >
                                {DECORATION_PACKAGES.map((pkg) => (
                                  <option key={pkg.id} value={pkg.id}>
                                    {pkg.name} {pkg.price > 0 ? `(+₹${pkg.price.toLocaleString("en-IN")})` : "(Included Free)"}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {/* Catering */}
                            <div className="col-12">
                              <label className="form-label small fw-semibold text-secondary mb-1">
                                <i className="bi bi-egg-fried me-1 text-success"></i> Catering Package
                              </label>
                              <select
                                className="form-select form-select-sm"
                                value={cat.id}
                                onChange={(e) =>
                                  handlePackageChange(
                                    venue.venueid,
                                    "catering",
                                    CATERING_PACKAGES.find((p) => p.id === e.target.value)
                                  )
                                }
                              >
                                {CATERING_PACKAGES.map((pkg) => (
                                  <option key={pkg.id} value={pkg.id}>
                                    {pkg.name} {pkg.price > 0 ? `(+₹${pkg.price.toLocaleString("en-IN")})` : "(Included Free)"}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {/* Photography */}
                            <div className="col-12">
                              <label className="form-label small fw-semibold text-secondary mb-1">
                                <i className="bi bi-camera me-1 text-info"></i> Photography Package
                              </label>
                              <select
                                className="form-select form-select-sm"
                                value={photo.id}
                                onChange={(e) =>
                                  handlePackageChange(
                                    venue.venueid,
                                    "photography",
                                    PHOTOGRAPHY_PACKAGES.find((p) => p.id === e.target.value)
                                  )
                                }
                              >
                                {PHOTOGRAPHY_PACKAGES.map((pkg) => (
                                  <option key={pkg.id} value={pkg.id}>
                                    {pkg.name} {pkg.price > 0 ? `(+₹${pkg.price.toLocaleString("en-IN")})` : "(Included Free)"}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>

                        {/* Item Total */}
                        <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top small">
                          <span className="text-muted">Item Subtotal (Venue + Packages):</span>
                          <strong className="text-dark">₹{itemSubtotal.toLocaleString("en-IN")}</strong>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Financial Total Summary */}
                <div className="card border-0 bg-light p-3 mb-3 rounded-3 border">
                  <h6 className="fw-bold text-dark mb-3 border-bottom pb-2">
                    <i className="bi bi-receipt me-1 text-primary"></i> Order Financial Breakdown
                  </h6>
                  <div className="d-flex justify-content-between py-1 small text-muted">
                    <span>Venues Rate Subtotal:</span>
                    <span>₹{venueSubtotal.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="d-flex justify-content-between py-1 small text-muted">
                    <span>Add-on Service Packages Subtotal:</span>
                    <span>₹{servicesSubtotal.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="d-flex justify-content-between py-1 small text-muted">
                    <span>GST Tax (18%):</span>
                    <span>₹{gstTax.toLocaleString("en-IN")}</span>
                  </div>
                  <hr className="my-2" />
                  <div className="d-flex justify-content-between fw-bold text-dark fs-6">
                    <span>Grand Total Payable:</span>
                    <span className="text-primary">₹{grandTotal.toLocaleString("en-IN")}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          {cartItems.length > 0 && (
            <div className="modal-footer bg-white p-3 rounded-0 border-top d-flex justify-content-between">
              <div>
                <span className="text-muted small d-block">Grand Total (incl. GST)</span>
                <span className="fw-bold fs-5 text-primary">₹{grandTotal.toLocaleString("en-IN")}</span>
              </div>
              <button
                className="btn btn-success rounded-pill px-4 fw-semibold d-flex align-items-center gap-2"
                onClick={handleProceedToPayment}
              >
                Proceed to Checkout <i className="bi bi-arrow-right"></i>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartDrawer;
export { DECORATION_PACKAGES, CATERING_PACKAGES, PHOTOGRAPHY_PACKAGES };
