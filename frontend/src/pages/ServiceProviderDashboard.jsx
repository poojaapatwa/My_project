import { useEffect, useMemo, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { logout } from "../features/auth/authSlice";
import { logoutUser } from "../services/authApi";
import {
  addProviderService,
  deleteProviderService,
  getServiceProviderDashboard,
  getServiceTypes,
  updateProviderService,
  updateServiceProvider,
  updateServiceRequestStatus,
} from "../services/serviceProviderApi";
import { deleteUser } from "../services/adminApi";
import { updateUserProfile } from "../services/userApi";

const defaultDashboard = {
  providername: "Service Provider",
  cityName: "Your City",
  gstno: "Not added",
  services: [],
  requests: [],
  stats: {
    activeServices: 0,
    bookingRequests: 0,
    totalRevenue: 0,
    rating: 0,
  },
};

const getDashboardRouteByRole = (roleid) => {
  const role = Number(roleid);
  if (role === 1) return "/admin/dashboard";
  if (role === 3) return "/vendor/dashboard";
  if (role === 4) return "/serviceprovider/dashboard";
  return "/user/dashboard";
};

const ServiceProviderDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const reduxUser = useSelector((state) => state.auth?.user);
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const currentUser = reduxUser || storedUser;
  const currentUserId = currentUser?.userid || currentUser?.id;
  const isServiceProvider = Number(currentUser?.roleid) === 4;
  const [dashboard, setDashboard] = useState(defaultDashboard);
  const [loading, setLoading] = useState(Boolean(currentUserId && isServiceProvider));
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [serviceTypes, setServiceTypes] = useState([]);
  const [serviceForm, setServiceForm] = useState({ servicetypeid: "", cost: "" });
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [profileForm, setProfileForm] = useState({
    providername: "",
    gstno: "",
    cityid: "",
  });

  // My Account (user profile) tab state
  const [activeProfileTab, setActiveProfileTab] = useState("main");
  const [userProfileForm, setUserProfileForm] = useState({
    firstname: currentUser?.firstname || "",
    lastname: currentUser?.lastname || "",
    username: currentUser?.username || "",
    email: currentUser?.email || "",
    contactnumber: currentUser?.contactnumber || "",
    roleid: currentUser?.roleid || 4,
  });
  const [isEditingUserProfile, setIsEditingUserProfile] = useState(false);
  const [userProfileSaving, setUserProfileSaving] = useState(false);
  const [userProfileMsg, setUserProfileMsg] = useState({ type: "", text: "" });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [profileDeleting, setProfileDeleting] = useState(false);

  useEffect(() => {
    if (!currentUserId) {
      navigate("/login", { replace: true });
      return;
    }

    if (!isServiceProvider) {
      navigate(getDashboardRouteByRole(currentUser?.roleid), { replace: true });
      return;
    }

    // Fetch service types independently so the dropdown is always available
    getServiceTypes()
      .then((res) => {
        setServiceTypes(res.data || []);
      })
      .catch((err) => {
        console.error("Service types fetch error:", err);
      });

    getServiceProviderDashboard(currentUserId)
      .then((res) => {
        const dashboardData = { ...defaultDashboard, ...res.data };
        setDashboard(dashboardData);
        setProfileForm({
          providername: dashboardData.providername || "",
          gstno: dashboardData.gstno || "",
          cityid: dashboardData.cityid || "",
        });
        setErrorMsg("");
      })
      .catch((err) => {
        console.error("Service provider dashboard error:", err);
        setErrorMsg("Dashboard data is loading or initializing. Please refresh if needed.");
      })
      .finally(() => setLoading(false));
  }, [currentUser?.roleid, currentUserId, isServiceProvider, navigate]);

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

  const reloadDashboard = async () => {
    const res = await getServiceProviderDashboard(currentUserId);
    const dashboardData = { ...defaultDashboard, ...res.data };
    setDashboard(dashboardData);
    setProfileForm({
      providername: dashboardData.providername || "",
      gstno: dashboardData.gstno || "",
      cityid: dashboardData.cityid || "",
    });
  };

  const handleProfileChange = (e) => {
    setProfileForm({ ...profileForm, [e.target.name]: e.target.value });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateServiceProvider(dashboard.providerid, {
        providername: profileForm.providername,
        gstno: profileForm.gstno,
        cityid: Number(profileForm.cityid),
        userid: currentUserId,
      });
      await reloadDashboard();
      setSuccessMsg("Provider profile updated successfully.");
      setErrorMsg("");
    } catch (err) {
      console.error("Profile update error:", err);
      setErrorMsg("Unable to update provider profile.");
    }
  };

  const handleServiceFormChange = (e) => {
    setServiceForm({ ...serviceForm, [e.target.name]: e.target.value });
  };

  const resetServiceForm = () => {
    setServiceForm({ servicetypeid: "", cost: "" });
    setEditingServiceId(null);
  };

  const handleServiceSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        providerid: dashboard.providerid,
        servicetypeid: Number(serviceForm.servicetypeid),
        cost: Number(serviceForm.cost),
      };

      if (editingServiceId) {
        await updateProviderService(editingServiceId, payload);
        setSuccessMsg("Service package updated successfully.");
      } else {
        await addProviderService(payload);
        setSuccessMsg("Service package added successfully.");
      }

      resetServiceForm();
      await reloadDashboard();
      setErrorMsg("");
    } catch (err) {
      console.error("Service save error:", err);
      setErrorMsg("Unable to save service package.");
    }
  };

  const handleEditService = (service) => {
    setEditingServiceId(service.serviceprovidertypeid);
    setServiceForm({
      servicetypeid: String(service.servicetypeid || ""),
      cost: String(service.cost || ""),
    });
  };

  const handleDeleteService = async (serviceprovidertypeid) => {
    try {
      await deleteProviderService(serviceprovidertypeid);
      await reloadDashboard();
      setSuccessMsg("Service package deleted successfully.");
      setErrorMsg("");
    } catch (err) {
      console.error("Service delete error:", err);
      setErrorMsg("Unable to delete service package.");
    }
  };

  const handleRequestStatus = async (servicedetailsid, requeststatus) => {
    try {
      await updateServiceRequestStatus(servicedetailsid, requeststatus);
      await reloadDashboard();
      setSuccessMsg(`Request marked as ${requeststatus}.`);
      setErrorMsg("");
    } catch (err) {
      console.error("Request status error:", err);
      setErrorMsg("Unable to update request status.");
    }
  };

  const displayName = currentUser?.firstname
    ? `${currentUser.firstname} ${currentUser.lastname || ""}`.trim()
    : currentUser?.username || "Service Provider";

  const stats = useMemo(
    () => [
      {
        label: "Active Services",
        value: dashboard.stats?.activeServices ?? 0,
        icon: "bi-briefcase-fill",
      },
      {
        label: "Booking Requests",
        value: dashboard.stats?.bookingRequests ?? 0,
        icon: "bi-calendar-check-fill",
      },
      {
        label: "Total Revenue",
        value: `Rs. ${Number(dashboard.stats?.totalRevenue || 0).toLocaleString("en-IN")}`,
        icon: "bi-currency-rupee",
      },
      {
        label: "Rating",
        value: dashboard.stats?.rating || "New",
        icon: "bi-star-fill",
      },
    ],
    [dashboard.stats]
  );

  return (
    <div className="min-vh-100 bg-light">
      <header className="bg-white border-bottom py-3 px-4 shadow-sm">
        <div className="d-flex justify-content-between align-items-center">
          <Link to="/" className="text-decoration-none d-flex align-items-center gap-2">
            <span className="fw-bold fs-4 text-dark m-0">
              Pick<span className="text-warning">My</span>Venue
            </span>
          </Link>
          <div className="d-flex align-items-center gap-3">
            <span className="fw-semibold text-dark">{displayName}</span>
            <button
              className="btn btn-outline-warning btn-sm rounded-pill px-3 fw-semibold"
              onClick={() => setActiveProfileTab(activeProfileTab === "profile" ? "main" : "profile")}
            >
              <i className="bi bi-person-circle me-1"></i> My Profile
            </button>
            <button onClick={handleLogout} className="btn btn-outline-danger rounded-pill px-3 btn-sm">
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="container py-5">
        {errorMsg && <div className="alert alert-warning rounded-3">{errorMsg}</div>}
        {successMsg && (
          <div className="alert alert-success alert-dismissible fade show rounded-3">
            {successMsg}
            <button type="button" className="btn-close" onClick={() => setSuccessMsg("")}></button>
          </div>
        )}

        {/* MY ACCOUNT / PROFILE PANEL */}
        {activeProfileTab === "profile" && (() => {
          const avatarInitials = currentUser?.firstname
            ? `${currentUser.firstname[0]}${currentUser.lastname?.[0] || ""}`.toUpperCase()
            : currentUser?.username?.[0]?.toUpperCase() || "S";

          const handleUserProfileChange = (e) => {
            const { name, value } = e.target;
            if (name === "contactnumber") {
              setUserProfileForm({ ...userProfileForm, contactnumber: value.replace(/\D/g, "").slice(0, 10) });
            } else {
              setUserProfileForm({ ...userProfileForm, [name]: value });
            }
          };

          const handleUserProfileSave = async (e) => {
            e.preventDefault();
            if (!/^\d{10}$/.test(userProfileForm.contactnumber.trim())) {
              setUserProfileMsg({ type: "danger", text: "Contact number must be exactly 10 digits!" });
              return;
            }
            try {
              setUserProfileSaving(true);
              const userId = currentUser?.userid || currentUser?.id;
              const res = await updateUserProfile(userId, userProfileForm);
              const updated = res.data || { ...currentUser, ...userProfileForm };
              localStorage.setItem("user", JSON.stringify(updated));
              setUserProfileMsg({ type: "success", text: "Profile updated successfully!" });
              setIsEditingUserProfile(false);
            } catch (err) {
              setUserProfileMsg({ type: "danger", text: "Failed to update profile. Please try again." });
            } finally {
              setUserProfileSaving(false);
              setTimeout(() => setUserProfileMsg({ type: "", text: "" }), 4000);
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
              setUserProfileMsg({ type: "danger", text: "Failed to delete account. Please try again." });
              setShowDeleteConfirm(false);
              setProfileDeleting(false);
              setTimeout(() => setUserProfileMsg({ type: "", text: "" }), 4000);
            }
          };

          return (
            <div className="mb-5">
              <div className="d-flex align-items-center justify-content-between mb-4">
                <h4 className="fw-bold text-dark m-0"><i className="bi bi-person-circle text-warning me-2"></i>My Profile</h4>
                <button className="btn btn-outline-secondary btn-sm rounded-pill px-3" onClick={() => { setActiveProfileTab("main"); setIsEditingUserProfile(false); }}>
                  <i className="bi bi-arrow-left me-1"></i>Back to Dashboard
                </button>
              </div>

              {userProfileMsg.text && (
                <div className={`alert alert-${userProfileMsg.type} alert-dismissible fade show rounded-3 mb-4`}>
                  <i className={`bi ${userProfileMsg.type === "success" ? "bi-check-circle-fill" : "bi-exclamation-triangle-fill"} me-2`}></i>
                  {userProfileMsg.text}
                  <button type="button" className="btn-close" onClick={() => setUserProfileMsg({ type: "", text: "" })}></button>
                </div>
              )}

              {isEditingUserProfile ? (
                <div className="card border-0 shadow-sm rounded-4 p-4">
                  <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
                    <h5 className="fw-bold text-dark m-0"><i className="bi bi-person-gear text-warning me-2"></i>Update Profile</h5>
                    <button className="btn btn-outline-secondary btn-sm rounded-pill" onClick={() => setIsEditingUserProfile(false)}><i className="bi bi-x-circle me-1"></i>Cancel</button>
                  </div>
                  <form onSubmit={handleUserProfileSave} noValidate>
                    <div className="row g-3">
                      <div className="col-md-6"><label className="form-label fw-semibold">First Name</label><input type="text" name="firstname" className="form-control rounded-3" value={userProfileForm.firstname} onChange={handleUserProfileChange} required /></div>
                      <div className="col-md-6"><label className="form-label fw-semibold">Last Name</label><input type="text" name="lastname" className="form-control rounded-3" value={userProfileForm.lastname} onChange={handleUserProfileChange} /></div>
                      <div className="col-md-6"><label className="form-label fw-semibold">Username</label><input type="text" name="username" className="form-control rounded-3" value={userProfileForm.username} onChange={handleUserProfileChange} required /></div>
                      <div className="col-md-6"><label className="form-label fw-semibold">Email Address</label><input type="email" name="email" className="form-control rounded-3" value={userProfileForm.email} onChange={handleUserProfileChange} required /></div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Contact Number</label>
                        <input type="tel" name="contactnumber" className="form-control rounded-3" placeholder="10 digit number" maxLength={10} value={userProfileForm.contactnumber} onChange={handleUserProfileChange} required />
                        <div className="form-text">Must be exactly 10 digits.</div>
                      </div>
                      <div className="col-md-6"><label className="form-label fw-semibold">Account Type</label><input type="text" className="form-control rounded-3 bg-light" value="Service Provider" readOnly /></div>
                      <div className="col-12 d-flex justify-content-end gap-2 mt-2">
                        <button type="button" className="btn btn-light border rounded-pill px-4" onClick={() => setIsEditingUserProfile(false)}>Cancel</button>
                        <button type="submit" className="btn btn-warning rounded-pill px-5 fw-bold" disabled={userProfileSaving}>
                          {userProfileSaving ? <><span className="spinner-border spinner-border-sm me-2"></span>Saving...</> : <><i className="bi bi-check-circle me-2"></i>Save Changes</>}
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="row g-4">
                  <div className="col-lg-4">
                    <div className="card border-0 shadow-sm rounded-4 text-center p-4 h-100">
                      <div className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style={{ width: "100px", height: "100px", background: "linear-gradient(135deg, #ffc107, #fd7e14)", fontSize: "2.2rem", fontWeight: "bold", color: "#fff" }}>
                        {avatarInitials}
                      </div>
                      <h4 className="fw-bold text-dark mb-1">{displayName}</h4>
                      <p className="text-muted small mb-3">@{currentUser?.username}</p>
                      <span className="badge bg-warning-subtle text-warning border border-warning-subtle px-3 py-2 rounded-pill">Service Provider</span>
                      <div className="mt-4">
                        <button className="btn btn-warning rounded-pill px-4 fw-semibold w-100" onClick={() => setIsEditingUserProfile(true)}>
                          <i className="bi bi-pencil-square me-2"></i>Edit Profile
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="col-lg-8">
                    <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
                      <h5 className="fw-bold text-dark mb-4 border-bottom pb-3"><i className="bi bi-person-lines-fill text-warning me-2"></i>Account Details</h5>
                      <div className="row g-3">
                        {[
                          { label: "First Name", value: currentUser?.firstname || "—", icon: "bi-person" },
                          { label: "Last Name", value: currentUser?.lastname || "—", icon: "bi-person" },
                          { label: "Username", value: currentUser?.username || "—", icon: "bi-at" },
                          { label: "Email Address", value: currentUser?.email || "—", icon: "bi-envelope" },
                          { label: "Contact Number", value: currentUser?.contactnumber || "—", icon: "bi-telephone" },
                          { label: "Account Type", value: "Service Provider", icon: "bi-shield-check" },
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
                      <p className="text-muted small mb-3">Permanently delete your account and all associated data. This cannot be undone.</p>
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

        {/* MAIN DASHBOARD — only shown when profile tab is closed */}
        {activeProfileTab === "main" && (<>

        <div className="row g-4 align-items-center mb-4">
          <div className="col-lg-7">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4 text-start">
                <span className="badge bg-primary-subtle text-primary px-3 py-2 mb-3">
                  Service Provider Portal
                </span>
                <h2 className="fw-bold text-dark mb-2">
                  {dashboard.providername || displayName}
                </h2>
                <p className="text-muted mb-4">
                  Manage service listings, customer requests and pricing from one place.
                </p>
                <div className="d-flex flex-wrap gap-3">
                  <a href="#service-manager" className="btn btn-primary rounded-pill px-4 fw-semibold">
                    <i className="bi bi-plus-circle me-2"></i>
                    Add Service
                  </a>
                  <a href="#provider-profile" className="btn btn-outline-primary rounded-pill px-4 fw-semibold">
                    <i className="bi bi-pencil-square me-2"></i>
                    Edit Profile
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4 text-start">
                <div className="d-flex align-items-center mb-3">
                  <div className="bg-warning-subtle text-warning rounded-circle d-flex align-items-center justify-content-center" style={{ width: "64px", height: "64px" }}>
                    <i className="bi bi-tools fs-2"></i>
                  </div>
                  <div className="ms-3">
                    <h5 className="fw-bold text-dark mb-1">{displayName}</h5>
                    <p className="text-muted mb-0">{dashboard.cityName}</p>
                  </div>
                </div>
                <div className="bg-light rounded-3 p-3">
                  <p className="text-muted small mb-1">GST Number</p>
                  <h6 className="fw-semibold mb-0">{dashboard.gstno || "Not added"}</h6>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4 mb-4">
          {stats.map((stat) => (
            <div className="col-md-6 col-xl-3" key={stat.label}>
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4 text-start">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <p className="text-muted small mb-1">{stat.label}</p>
                      <h3 className="fw-bold text-dark mb-0">{stat.value}</h3>
                    </div>
                    <i className={`${stat.icon} fs-2 text-primary`}></i>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="row g-4 mb-4">
          <div className="col-lg-5">
            <div id="provider-profile" className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4 text-start">
                <h4 className="fw-bold text-dark mb-3">Provider Profile</h4>
                <form onSubmit={handleProfileSubmit}>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Provider Name</label>
                    <input
                      className="form-control"
                      name="providername"
                      value={profileForm.providername}
                      onChange={handleProfileChange}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">GST Number</label>
                    <input
                      className="form-control"
                      name="gstno"
                      value={profileForm.gstno}
                      onChange={handleProfileChange}
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold">City ID</label>
                    <input
                      type="number"
                      className="form-control"
                      name="cityid"
                      value={profileForm.cityid}
                      onChange={handleProfileChange}
                      required
                    />
                  </div>

                  <button className="btn btn-primary rounded-pill px-4 fw-semibold">
                    Save Profile
                  </button>
                </form>
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <div id="service-manager" className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4 text-start">
                <h4 className="fw-bold text-dark mb-3">
                  {editingServiceId ? "Edit Service Package" : "Add Service Package"}
                </h4>
                <form onSubmit={handleServiceSubmit}>
                  <div className="row g-3 align-items-end">
                    <div className="col-md-5">
                      <label className="form-label fw-semibold">Service Type</label>
                      <select
                        className="form-select"
                        name="servicetypeid"
                        value={serviceForm.servicetypeid}
                        onChange={handleServiceFormChange}
                        required
                      >
                        <option value="">Select service</option>
                        {serviceTypes.map((type) => (
                          <option value={type.servicetypeid} key={type.servicetypeid}>
                            {type.servicename}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold">Cost</label>
                      <input
                        type="number"
                        className="form-control"
                        name="cost"
                        value={serviceForm.cost}
                        onChange={handleServiceFormChange}
                        required
                      />
                    </div>

                    <div className="col-md-3 d-grid">
                      <button className="btn btn-primary rounded-pill fw-semibold">
                        {editingServiceId ? "Update" : "Add"}
                      </button>
                    </div>
                  </div>
                </form>

                {editingServiceId && (
                  <button className="btn btn-link px-0 mt-2" onClick={resetServiceForm}>
                    Cancel edit
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4">
          <div className="col-lg-7">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h4 className="fw-bold text-dark mb-0">My Services</h4>
                  {loading && <span className="spinner-border spinner-border-sm text-primary"></span>}
                </div>

                {dashboard.services?.length ? (
                  <div className="table-responsive">
                    <table className="table align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Service</th>
                          <th>Cost</th>
                          <th className="text-end">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dashboard.services.map((service) => (
                          <tr key={service.serviceprovidertypeid}>
                            <td className="fw-semibold">{service.servicename}</td>
                            <td>Rs. {Number(service.cost || 0).toLocaleString("en-IN")}</td>
                            <td className="text-end">
                              <span className="badge bg-success-subtle text-success">Active</span>
                              <button
                                className="btn btn-sm btn-outline-primary ms-2"
                                onClick={() => handleEditService(service)}
                              >
                                Edit
                              </button>
                              <button
                                className="btn btn-sm btn-outline-danger ms-2"
                                onClick={() => handleDeleteService(service.serviceprovidertypeid)}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center text-muted py-4">
                    <i className="bi bi-briefcase fs-1 d-block mb-2"></i>
                    No services added yet.
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="card border-0 shadow-sm rounded-4 h-100">
              <div className="card-body p-4">
                <h4 className="fw-bold text-dark mb-3 text-start">Recent Requests</h4>

                {dashboard.requests?.length ? (
                  <div className="d-grid gap-3">
                    {dashboard.requests.map((request) => (
                      <div className="border rounded-3 p-3 text-start" key={request.servicedetailsid}>
                        <div className="d-flex justify-content-between align-items-start">
                          <div>
                            <h6 className="fw-bold mb-1">{request.customerName || "Customer"}</h6>
                            <p className="text-muted small mb-0">
                              Booking #{request.bookingid} {request.bookingdate ? `on ${request.bookingdate}` : ""}
                            </p>
                          </div>
                          <span className="badge bg-warning-subtle text-warning">
                            {request.requeststatus || (request.bookingstatus ? "confirmed" : "pending")}
                          </span>
                        </div>
                        <div className="d-flex gap-2 mt-3">
                          <button
                            className="btn btn-sm btn-success rounded-pill px-3"
                            onClick={() => handleRequestStatus(request.servicedetailsid, "accepted")}
                          >
                            Accept
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger rounded-pill px-3"
                            onClick={() => handleRequestStatus(request.servicedetailsid, "rejected")}
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-muted py-4">
                    <i className="bi bi-inbox fs-1 d-block mb-2"></i>
                    No service requests yet.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        </>)}
      </div>
    </div>
  );
};

export default ServiceProviderDashboard;
