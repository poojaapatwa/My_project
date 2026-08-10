import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { logout } from "../features/auth/authSlice";
import { logoutUser } from "../services/authApi";
import { getMyVenues, createVenue, updateVenue, deleteVenue } from "../services/vendorApi";
import { getAllBookings, deleteUser } from "../services/adminApi";
import { updateUserProfile } from "../services/userApi";
import { getVenueImage, handleImageError } from "../utils/imageUtils";

const VendorDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const reduxUser = useSelector((state) => state.auth?.user);
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const currentUser = reduxUser || storedUser;

  const [activeTab, setActiveTab] = useState("my-venues");
  const [venues, setVenues] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alertMsg, setAlertMsg] = useState("");
  const [imageFileName, setImageFileName] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [editingVenueId, setEditingVenueId] = useState(null);

  // Profile tab state
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [profileDeleting, setProfileDeleting] = useState(false);
  const [profileForm, setProfileForm] = useState({
    firstname: currentUser?.firstname || "",
    lastname: currentUser?.lastname || "",
    username: currentUser?.username || "",
    email: currentUser?.email || "",
    contactnumber: currentUser?.contactnumber || "",
    roleid: currentUser?.roleid || 3,
  });

  const [formData, setFormData] = useState({
    venuename: "",
    address: "",
    capacity: "",
    priceperday: "",
    registrationnumber: "",
    gstno: "",
    imageurl: "",
    cityid: 1,
    venuetypeid: 1,
    userid: currentUser?.userid || currentUser?.id || null,
  });

  const fetchVendorData = async () => {
    try {
      setLoading(true);
      const [venueRes, bookingRes, userRes] = await Promise.all([
        getMyVenues().catch(() => ({ data: [] })),
        getAllBookings().catch(() => ({ data: [] })),
        Promise.resolve({ data: [] }),
      ]);
      const myVenues = venueRes.data || [];
      const myVenueIds = new Set(myVenues.map((v) => v.venueid || v.id));
      const myBookings = (bookingRes.data || []).filter(
        (b) => myVenueIds.has(b.venueid)
      );
      setVenues(myVenues);
      setBookings(myBookings);
      setUsers(userRes.data || []);
    } catch (err) {
      console.error("Failed to load vendor data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendorData();
  }, []);

  const handleLogout = async () => {
    try {
      await logoutUser().catch(() => {});
    } finally {
      dispatch(logout());
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/login");
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const [previewUrl, setPreviewUrl] = useState("");

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setErrors((prev) => ({ ...prev, imageurl: "Invalid file type. Please select an image (JPEG, PNG, WEBP)." }));
        return;
      }
      const cleanPath = `/images/${file.name}`;
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
        setImageFile(file);
        setFormData((prev) => ({ ...prev, imageurl: cleanPath }));
        setImageFileName(file.name);
        setErrors((prev) => ({ ...prev, imageurl: "" }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setFormData((prev) => ({ ...prev, imageurl: "" }));
    setPreviewUrl("");
    setImageFileName("");
    setImageFile(null);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.venuename || formData.venuename.trim().length < 3) {
      newErrors.venuename = "Venue name is required (at least 3 characters).";
    }

    if (!formData.address || formData.address.trim().length < 5) {
      newErrors.address = "Address is required (at least 5 characters).";
    }

    const cap = Number(formData.capacity);
    if (!formData.capacity || isNaN(cap) || cap < 10 || cap > 10000) {
      newErrors.capacity = "Guest capacity must be a valid number between 10 and 10,000.";
    }

    const price = Number(formData.priceperday);
    if (!formData.priceperday || isNaN(price) || price < 1000) {
      newErrors.priceperday = "Price per day must be at least ₹1,000.";
    }

    if (!formData.registrationnumber || formData.registrationnumber.trim().length < 3) {
      newErrors.registrationnumber = "Registration number is required (minimum 3 characters).";
    }

    if (!formData.gstno || formData.gstno.trim().length < 5) {
      newErrors.gstno = "GST number is required (minimum 5 characters).";
    }

    if (!formData.imageurl) {
      newErrors.imageurl = "Venue image is required. Please upload an image file.";
    }

    if (!formData.cityid) {
      newErrors.cityid = "Please select a valid city.";
    }

    if (!formData.venuetypeid) {
      newErrors.venuetypeid = "Please select a venue type.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setEditingVenueId(null);
    setFormData({
      venuename: "",
      address: "",
      capacity: "",
      priceperday: "",
      registrationnumber: "",
      gstno: "",
      imageurl: "",
      cityid: 1,
      venuetypeid: 1,
      userid: currentUser?.userid || currentUser?.id || null,
    });
    setImageFileName("");
    setImageFile(null);
    setErrors({});
  };

  const handleEditVenue = (venue) => {
    const vId = venue.venueid || venue.id;
    setEditingVenueId(vId);
    setFormData({
      venuename: venue.venuename || "",
      address: venue.address || "",
      capacity: venue.capacity || "",
      priceperday: venue.priceperday || "",
      registrationnumber: venue.registrationnumber || "",
      gstno: venue.gstno || "",
      imageurl: venue.imageurl || "",
      cityid: venue.cityid || 1,
      venuetypeid: venue.venuetypeid || 1,
      userid: venue.userid || currentUser?.userid || currentUser?.id || null,
    });
    setImageFileName(venue.imageurl ? "Current Venue Image Loaded" : "");
    setErrors({});
    setActiveTab("add-venue");
  };

  const handleCreateVenue = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }

    try {
      const payload = new FormData();
      ["venuename", "address", "registrationnumber", "gstno"].forEach((field) => payload.append(field, formData[field].trim()));
      payload.append("capacity", String(Number(formData.capacity)));
      payload.append("priceperday", String(Number(formData.priceperday)));
      payload.append("cityid", String(Number(formData.cityid)));
      payload.append("venuetypeid", String(Number(formData.venuetypeid)));
      if (imageFile) payload.append("image", imageFile);

      if (editingVenueId) {
        const res = await updateVenue(editingVenueId, payload);
        const updatedObj = res.data || { ...payload, venueid: editingVenueId };
        setVenues(venues.map((v) => ((v.venueid || v.id) === editingVenueId ? updatedObj : v)));
        setAlertMsg("Venue updated successfully!");
      } else {
        const res = await createVenue(payload);
        setVenues([...venues, res.data]);
        setAlertMsg("Venue registered successfully!");
      }

      resetForm();
      setActiveTab("my-venues");
      setTimeout(() => setAlertMsg(""), 3000);
    } catch (err) {
      console.error("Save venue error:", err);
      setAlertMsg(err.response?.data?.message || "Unable to register venue. Please check the highlighted fields.");
    }
  };

  const handleDeleteVenue = async (id) => {
    if (window.confirm("Are you sure you want to remove this venue?")) {
      try {
        await deleteVenue(id);
        setVenues(venues.filter((v) => (v.venueid || v.id) !== id));
        setAlertMsg("Venue removed successfully.");
        setTimeout(() => setAlertMsg(""), 3000);
      } catch (err) {
        alert("Failed to delete venue.");
      }
    }
  };

  const displayName = currentUser?.firstname
    ? `${currentUser.firstname} ${currentUser.lastname || ""}`.trim()
    : currentUser?.username || "Venue Owner";

  return (
    <div className="min-vh-100 bg-light">
      {/* Top Header */}
      <header className="bg-white border-bottom sticky-top shadow-sm py-3 px-4">
        <div className="d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center gap-3">
            <Link to="/" className="text-decoration-none d-flex align-items-center gap-2">
              <div className="bg-success text-white rounded-3 p-2 d-flex align-items-center justify-content-center" style={{ width: "40px", height: "40px" }}>
                <i className="bi bi-building fs-5"></i>
              </div>
              <span className="fw-bold fs-4 text-dark m-0">
                Pick<span className="text-success">My</span>Venue
              </span>
            </Link>
            <span className="badge bg-success-subtle text-success border border-success-subtle px-3 py-2 rounded-pill fw-semibold">
              Venue Owner Portal
            </span>
          </div>

          <div className="d-flex align-items-center gap-3">
            <span className="fw-semibold text-dark d-none d-md-inline">Welcome, {displayName}</span>
            <button onClick={handleLogout} className="btn btn-outline-danger rounded-pill px-3 btn-sm fw-semibold">
              <i className="bi bi-box-arrow-right me-1"></i> Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container py-4">
        {alertMsg && <div className="alert alert-success alert-dismissible fade show rounded-3 mb-4">{alertMsg}</div>}

        {/* Top Pills Nav */}
        <div className="card border-0 shadow-sm rounded-4 mb-4">
          <div className="card-body p-2">
            <ul className="nav nav-pills nav-fill gap-2">
              <li className="nav-item">
                <button
                  className={`nav-link rounded-3 fw-semibold py-2.5 ${activeTab === "my-venues" ? "active bg-success text-white" : "text-dark"}`}
                  onClick={() => setActiveTab("my-venues")}
                >
                  <i className="bi bi-building-check me-2"></i> My Venues ({venues.length})
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link rounded-3 fw-semibold py-2.5 ${activeTab === "add-venue" ? "active bg-success text-white" : "text-dark"}`}
                  onClick={() => setActiveTab("add-venue")}
                >
                  <i className={`bi ${editingVenueId ? "bi-pencil-square" : "bi-plus-circle"} me-2`}></i> {editingVenueId ? "Edit Venue" : "Add New Venue"}
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link rounded-3 fw-semibold py-2.5 ${activeTab === "bookings" ? "active bg-success text-white" : "text-dark"}`}
                  onClick={() => setActiveTab("bookings")}
                >
                  <i className="bi bi-journal-check me-2"></i> Received Bookings ({bookings.length})
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link rounded-3 fw-semibold py-2.5 ${activeTab === "my-profile" ? "active bg-success text-white" : "text-dark"}`}
                  onClick={() => setActiveTab("my-profile")}
                >
                  <i className="bi bi-person-circle me-2"></i> My Profile
                </button>
              </li>
            </ul>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3 text-muted">Loading Vendor Dashboard...</p>
          </div>
        ) : (
          <>
            {/* MY VENUES TAB */}
            {activeTab === "my-venues" && (
              <div className="row g-4">
                {venues.length === 0 ? (
                  <div className="col-12">
                    <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
                      <div className="bg-success-subtle text-success rounded-circle d-inline-flex p-3 mb-3 mx-auto">
                        <i className="bi bi-building-add fs-2"></i>
                      </div>
                      <h4 className="fw-bold">No Venues Registered Yet</h4>
                      <p className="text-muted mb-4">Click below to add your first banquet hall or event venue.</p>
                      <button onClick={() => setActiveTab("add-venue")} className="btn btn-success rounded-pill px-4 fw-semibold mx-auto">
                        Add New Venue
                      </button>
                    </div>
                  </div>
                ) : (
                  venues.map((v) => {
                    const vId = v.venueid || v.id;
                    return (
                      <div key={vId} className="col-md-6 col-lg-4">
                        <div className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden bg-white">
                          <img
                            src={getVenueImage(v.imageurl, vId)}
                            alt={v.venuename}
                            className="card-img-top"
                            style={{ height: "200px", objectFit: "cover" }}
                            onError={(e) => handleImageError(e, vId)}
                          />
                          <div className="card-body p-4 d-flex flex-column justify-content-between">
                            <div>
                              <div className="d-flex justify-content-between align-items-start mb-2">
                                <h5 className="fw-bold text-dark m-0">{v.venuename}</h5>
                                <span className="badge bg-success-subtle text-success border border-success-subtle">
                                  #{vId}
                                </span>
                              </div>
                              <p className="text-muted small mb-3">
                                <i className="bi bi-geo-alt me-1 text-danger"></i>
                                {v.address}
                              </p>
                              <div className="d-flex justify-content-between align-items-center mb-3">
                                <span className="badge bg-light text-dark border">
                                  <i className="bi bi-people me-1"></i> {v.capacity} Guests
                                </span>
                                <span className="fw-bold text-success fs-5">
                                  ₹{Number(v.priceperday || 0).toLocaleString("en-IN")}/day
                                </span>
                              </div>
                              <div className="small text-muted border-top pt-2">
                                <div><strong>Registration:</strong> {v.registrationnumber || "REG-1001"}</div>
                                <div><strong>GST Number:</strong> {v.gstno || "GST-1001"}</div>
                              </div>
                            </div>
                            <div className="mt-4 pt-3 border-top d-flex gap-2">
                              <button
                                onClick={() => handleEditVenue(v)}
                                className="btn btn-outline-primary btn-sm w-50 rounded-pill fw-semibold"
                              >
                                <i className="bi bi-pencil me-1"></i> Edit
                              </button>
                              <button
                                onClick={() => handleDeleteVenue(vId)}
                                className="btn btn-outline-danger btn-sm w-50 rounded-pill fw-semibold"
                              >
                                <i className="bi bi-trash me-1"></i> Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* ADD / EDIT VENUE TAB */}
            {activeTab === "add-venue" && (
              <div className="card border-0 shadow-sm rounded-4 bg-white p-4 p-lg-5">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h4 className="fw-bold text-dark m-0">
                    {editingVenueId ? `Edit Venue Details (ID #${editingVenueId})` : "Register New Event Venue"}
                  </h4>
                  {editingVenueId && (
                    <button type="button" onClick={resetForm} className="btn btn-outline-secondary btn-sm rounded-pill px-3 fw-semibold">
                      <i className="bi bi-x-circle me-1"></i> Cancel Edit
                    </button>
                  )}
                </div>
                <form onSubmit={handleCreateVenue} noValidate>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Venue Name *</label>
                      <input
                        type="text"
                        className={`form-control rounded-3 ${errors.venuename ? "is-invalid" : ""}`}
                        name="venuename"
                        placeholder="e.g. Royal Grand Palace"
                        value={formData.venuename}
                        onChange={handleFormChange}
                      />
                      {errors.venuename && <div className="invalid-feedback">{errors.venuename}</div>}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Venue Type *</label>
                      <select
                        className={`form-select rounded-3 ${errors.venuetypeid ? "is-invalid" : ""}`}
                        name="venuetypeid"
                        value={formData.venuetypeid}
                        onChange={handleFormChange}
                      >
                        <option value="1">Marriage Hall</option>
                        <option value="2">Banquet Hall</option>
                        <option value="3">Resort & Lawn</option>
                      </select>
                      {errors.venuetypeid && <div className="invalid-feedback">{errors.venuetypeid}</div>}
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold">Address *</label>
                      <input
                        type="text"
                        className={`form-control rounded-3 ${errors.address ? "is-invalid" : ""}`}
                        name="address"
                        placeholder="e.g. Hadapsar, Pune, Maharashtra"
                        value={formData.address}
                        onChange={handleFormChange}
                      />
                      {errors.address && <div className="invalid-feedback">{errors.address}</div>}
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold">Guest Capacity *</label>
                      <input
                        type="number"
                        className={`form-control rounded-3 ${errors.capacity ? "is-invalid" : ""}`}
                        name="capacity"
                        placeholder="e.g. 500"
                        value={formData.capacity}
                        onChange={handleFormChange}
                      />
                      {errors.capacity && <div className="invalid-feedback">{errors.capacity}</div>}
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold">Price Per Day (₹) *</label>
                      <input
                        type="number"
                        className={`form-control rounded-3 ${errors.priceperday ? "is-invalid" : ""}`}
                        name="priceperday"
                        placeholder="e.g. 75000"
                        value={formData.priceperday}
                        onChange={handleFormChange}
                      />
                      {errors.priceperday && <div className="invalid-feedback">{errors.priceperday}</div>}
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold">City *</label>
                      <select
                        className={`form-select rounded-3 ${errors.cityid ? "is-invalid" : ""}`}
                        name="cityid"
                        value={formData.cityid}
                        onChange={handleFormChange}
                      >
                        <option value="1">Pune</option>
                        <option value="2">Mumbai</option>
                        <option value="3">Surat</option>
                      </select>
                      {errors.cityid && <div className="invalid-feedback">{errors.cityid}</div>}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Registration Number *</label>
                      <input
                        type="text"
                        className={`form-control rounded-3 ${errors.registrationnumber ? "is-invalid" : ""}`}
                        name="registrationnumber"
                        placeholder="e.g. REG1001"
                        value={formData.registrationnumber}
                        onChange={handleFormChange}
                      />
                      {errors.registrationnumber && <div className="invalid-feedback">{errors.registrationnumber}</div>}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">GST Number *</label>
                      <input
                        type="text"
                        className={`form-control rounded-3 ${errors.gstno ? "is-invalid" : ""}`}
                        name="gstno"
                        placeholder="e.g. 27AAAAA0000A1Z5"
                        value={formData.gstno}
                        onChange={handleFormChange}
                      />
                      {errors.gstno && <div className="invalid-feedback">{errors.gstno}</div>}
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold">Venue Image (Select File) *</label>
                      <input
                        type="file"
                        accept="image/*"
                        className={`form-control rounded-3 ${errors.imageurl ? "is-invalid" : ""}`}
                        onChange={handleImageFileChange}
                      />
                      {errors.imageurl && <div className="invalid-feedback">{errors.imageurl}</div>}
                      {formData.imageurl && (
                        <div className="mt-3 p-3 border rounded-3 bg-light d-flex align-items-center justify-content-between">
                          <div className="d-flex align-items-center gap-3">
                            <img
                              src={previewUrl || getVenueImage(formData.imageurl)}
                              alt="Uploaded Preview"
                              style={{ width: "80px", height: "60px", objectFit: "cover", borderRadius: "8px" }}
                            />
                            <div>
                              <p className="fw-semibold mb-0 small">{imageFileName || "Venue Image Selected"}</p>
                              <span className="text-success small"><i className="bi bi-check-circle-fill me-1"></i> File loaded</span>
                            </div>
                          </div>
                          <button type="button" onClick={handleRemoveImage} className="btn btn-outline-danger btn-sm rounded-pill">
                            <i className="bi bi-trash me-1"></i> Remove Image
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="col-12 mt-4 d-flex gap-3">
                      <button type="submit" className="btn btn-success rounded-pill px-5 fw-bold">
                        <i className={`bi ${editingVenueId ? "bi-pencil-square" : "bi-check-circle"} me-2`}></i>
                        {editingVenueId ? "Update Venue Details" : "Register Venue"}
                      </button>
                      {editingVenueId && (
                        <button type="button" onClick={resetForm} className="btn btn-outline-secondary rounded-pill px-4 fw-semibold">
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </form>
              </div>
            )}

            {/* RECEIVED BOOKINGS TAB */}
            {activeTab === "bookings" && (
              <div className="card border-0 shadow-sm rounded-4 bg-white">
                <div className="card-header bg-white border-0 p-4">
                  <h5 className="fw-bold text-dark m-0">Bookings Received for Your Venues</h5>
                </div>
                <div className="card-body p-0">
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th className="ps-4">SR No</th>
                          <th>Venue</th>
                          <th>Customer Name</th>
                          <th>Booking Date</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.map((b, idx) => {
                          const customer = users.find((u) => u.userid === b.userid);
                          const customerName = customer
                            ? `${customer.firstname || ""} ${customer.lastname || ""}`.trim() || customer.username
                            : b.user?.firstname
                            ? `${b.user.firstname} ${b.user.lastname || ""}`.trim()
                            : `Customer #${b.userid}`;

                          return (
                            <tr key={b.bookingid || idx}>
                              <td className="ps-4 fw-bold">{idx + 1}</td>
                              <td className="fw-semibold text-success">{b.venue?.venuename || `Venue #${b.venueid}`}</td>
                              <td className="fw-medium text-dark">{customerName}</td>
                              <td>{b.bookingdate || "2026-08-15"}</td>
                              <td>
                                <span className={`badge rounded-pill px-3 py-1.5 ${b.bookingstatus ? "bg-success-subtle text-success" : "bg-danger-subtle text-danger"}`}>
                                  {b.bookingstatus ? "Confirmed" : "Cancelled"}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
            {/* MY PROFILE TAB */}
            {activeTab === "my-profile" && (() => {
              const avatarInitials = currentUser?.firstname
                ? `${currentUser.firstname[0]}${currentUser.lastname?.[0] || ""}`.toUpperCase()
                : currentUser?.username?.[0]?.toUpperCase() || "V";

              const handleProfileChange = (e) => {
                const { name, value } = e.target;
                if (name === "contactnumber") {
                  setProfileForm({ ...profileForm, contactnumber: value.replace(/\D/g, "").slice(0, 10) });
                } else {
                  setProfileForm({ ...profileForm, [name]: value });
                }
              };

              const handleProfileSave = async (e) => {
                e.preventDefault();
                if (!/^\d{10}$/.test(profileForm.contactnumber.trim())) {
                  setProfileMsg({ type: "danger", text: "Contact number must be exactly 10 digits!" });
                  return;
                }
                try {
                  setProfileSaving(true);
                  const userId = currentUser?.userid || currentUser?.id;
                  const res = await updateUserProfile(userId, profileForm);
                  const updated = res.data || { ...currentUser, ...profileForm };
                  localStorage.setItem("user", JSON.stringify(updated));
                  setProfileMsg({ type: "success", text: "Profile updated successfully!" });
                  setIsEditingProfile(false);
                } catch (err) {
                  setProfileMsg({ type: "danger", text: "Failed to update profile. Please try again." });
                } finally {
                  setProfileSaving(false);
                  setTimeout(() => setProfileMsg({ type: "", text: "" }), 4000);
                }
              };

              const handleDeleteAccount = async () => {
                try {
                  setProfileDeleting(true);
                  const userId = currentUser?.userid || currentUser?.id;
                  await deleteUser(userId);
                  dispatch(logout());
                  localStorage.removeItem("user");
                  localStorage.removeItem("token");
                  navigate("/");
                } catch (err) {
                  setProfileMsg({ type: "danger", text: "Failed to delete account. Please try again." });
                  setShowDeleteConfirm(false);
                  setProfileDeleting(false);
                  setTimeout(() => setProfileMsg({ type: "", text: "" }), 4000);
                }
              };

              return (
                <div>
                  {profileMsg.text && (
                    <div className={`alert alert-${profileMsg.type} alert-dismissible fade show rounded-3 mb-4`}>
                      <i className={`bi ${profileMsg.type === "success" ? "bi-check-circle-fill" : "bi-exclamation-triangle-fill"} me-2`}></i>
                      {profileMsg.text}
                      <button type="button" className="btn-close" onClick={() => setProfileMsg({ type: "", text: "" })}></button>
                    </div>
                  )}

                  {isEditingProfile ? (
                    <div className="card border-0 shadow-sm rounded-4 p-4">
                      <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
                        <h5 className="fw-bold text-dark m-0">
                          <i className="bi bi-person-gear text-success me-2"></i>Update Profile
                        </h5>
                        <button className="btn btn-outline-secondary btn-sm rounded-pill px-3" onClick={() => setIsEditingProfile(false)}>
                          <i className="bi bi-x-circle me-1"></i>Cancel
                        </button>
                      </div>
                      <form onSubmit={handleProfileSave} noValidate>
                        <div className="row g-3">
                          <div className="col-md-6">
                            <label className="form-label fw-semibold">First Name</label>
                            <input type="text" name="firstname" className="form-control rounded-3" value={profileForm.firstname} onChange={handleProfileChange} required />
                          </div>
                          <div className="col-md-6">
                            <label className="form-label fw-semibold">Last Name</label>
                            <input type="text" name="lastname" className="form-control rounded-3" value={profileForm.lastname} onChange={handleProfileChange} />
                          </div>
                          <div className="col-md-6">
                            <label className="form-label fw-semibold">Username</label>
                            <input type="text" name="username" className="form-control rounded-3" value={profileForm.username} onChange={handleProfileChange} required />
                          </div>
                          <div className="col-md-6">
                            <label className="form-label fw-semibold">Email Address</label>
                            <input type="email" name="email" className="form-control rounded-3" value={profileForm.email} onChange={handleProfileChange} required />
                          </div>
                          <div className="col-md-6">
                            <label className="form-label fw-semibold">Contact Number</label>
                            <input type="tel" name="contactnumber" className="form-control rounded-3" placeholder="10 digit number" maxLength={10} value={profileForm.contactnumber} onChange={handleProfileChange} required />
                            <div className="form-text">Must be exactly 10 digits.</div>
                          </div>
                          <div className="col-md-6">
                            <label className="form-label fw-semibold">Account Type</label>
                            <input type="text" className="form-control rounded-3 bg-light" value="Venue Owner" readOnly />
                          </div>
                          <div className="col-12 d-flex justify-content-end gap-2 mt-2">
                            <button type="button" className="btn btn-light border rounded-pill px-4" onClick={() => setIsEditingProfile(false)}>Cancel</button>
                            <button type="submit" className="btn btn-success rounded-pill px-5 fw-bold" disabled={profileSaving}>
                              {profileSaving ? <><span className="spinner-border spinner-border-sm me-2"></span>Saving...</> : <><i className="bi bi-check-circle me-2"></i>Save Changes</>}
                            </button>
                          </div>
                        </div>
                      </form>
                    </div>
                  ) : (
                    <div className="row g-4">
                      <div className="col-lg-4">
                        <div className="card border-0 shadow-sm rounded-4 text-center p-4 h-100">
                          <div className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style={{ width: "100px", height: "100px", background: "linear-gradient(135deg, #198754, #0d6efd)", fontSize: "2.2rem", fontWeight: "bold", color: "#fff" }}>
                            {avatarInitials}
                          </div>
                          <h4 className="fw-bold text-dark mb-1">
                            {currentUser?.firstname ? `${currentUser.firstname} ${currentUser.lastname || ""}`.trim() : currentUser?.username || "Venue Owner"}
                          </h4>
                          <p className="text-muted small mb-3">@{currentUser?.username}</p>
                          <span className="badge bg-success-subtle text-success border border-success-subtle px-3 py-2 rounded-pill">Venue Owner</span>
                          <div className="mt-4">
                            <button className="btn btn-success rounded-pill px-4 fw-semibold w-100" onClick={() => setIsEditingProfile(true)}>
                              <i className="bi bi-pencil-square me-2"></i>Edit Profile
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="col-lg-8">
                        <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
                          <h5 className="fw-bold text-dark mb-4 border-bottom pb-3">
                            <i className="bi bi-person-lines-fill text-success me-2"></i>Account Details
                          </h5>
                          <div className="row g-3">
                            {[
                              { label: "First Name", value: currentUser?.firstname || "—", icon: "bi-person" },
                              { label: "Last Name", value: currentUser?.lastname || "—", icon: "bi-person" },
                              { label: "Username", value: currentUser?.username || "—", icon: "bi-at" },
                              { label: "Email Address", value: currentUser?.email || "—", icon: "bi-envelope" },
                              { label: "Contact Number", value: currentUser?.contactnumber || "—", icon: "bi-telephone" },
                              { label: "Account Type", value: "Venue Owner", icon: "bi-shield-check" },
                            ].map((item) => (
                              <div className="col-md-6" key={item.label}>
                                <div className="bg-light rounded-3 p-3">
                                  <p className="text-muted small mb-1"><i className={`bi ${item.icon} me-1`}></i>{item.label}</p>
                                  <p className="fw-semibold text-dark mb-0">{item.value}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="col-12">
                        <div className="card border-0 shadow-sm rounded-4 p-4" style={{ borderLeft: "4px solid #dc3545" }}>
                          <h5 className="fw-bold text-danger mb-2"><i className="bi bi-exclamation-triangle-fill me-2"></i>Danger Zone</h5>
                          <p className="text-muted small mb-3">Permanently delete your account and all associated data. This action cannot be undone.</p>
                          {!showDeleteConfirm ? (
                            <button className="btn btn-outline-danger rounded-pill px-4 fw-semibold" onClick={() => setShowDeleteConfirm(true)}>
                              <i className="bi bi-trash3 me-2"></i>Delete My Account
                            </button>
                          ) : (
                            <div className="d-flex flex-wrap align-items-center gap-3">
                              <span className="fw-semibold text-danger small"><i className="bi bi-question-circle me-1"></i>Are you absolutely sure? This cannot be undone.</span>
                              <button className="btn btn-danger rounded-pill px-4 fw-bold" onClick={handleDeleteAccount} disabled={profileDeleting}>
                                {profileDeleting ? <><span className="spinner-border spinner-border-sm me-2"></span>Deleting...</> : <><i className="bi bi-trash3-fill me-2"></i>Yes, Delete My Account</>}
                              </button>
                              <button className="btn btn-light border rounded-pill px-4" onClick={() => setShowDeleteConfirm(false)} disabled={profileDeleting}>Cancel</button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </>
        )}
      </div>
    </div>
  );
};

export default VendorDashboard;
