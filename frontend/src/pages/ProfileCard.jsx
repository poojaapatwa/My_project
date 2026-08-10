import React from "react";

const ProfileCard = ({ user, onEdit }) => {
  const firstName = user?.firstname ? user.firstname.charAt(0).toUpperCase() + user.firstname.slice(1) : "";
  const lastName = user?.lastname ? user.lastname.charAt(0).toUpperCase() + user.lastname.slice(1) : "";
  const fullName = `${firstName} ${lastName}`.trim() || user?.username || "User Profile";
  const initials = `${firstName[0] || user?.username?.[0] || "U"}${lastName[0] || ""}`.toUpperCase();

  return (
    <div className="pmv-card p-4">
      {/* Header Profile Summary */}
      <div className="d-flex flex-column flex-md-row align-items-center gap-4 mb-4 pb-4 border-bottom">
        <div
          className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold fs-2 shadow-sm"
          style={{ width: "90px", height: "90px" }}
        >
          {initials}
        </div>
        <div className="text-center text-md-start flex-grow-1">
          <div className="d-flex align-items-center justify-content-center justify-content-md-start gap-2 mb-1">
            <h4 className="fw-bold m-0 text-dark">
              {fullName}
            </h4>
            <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill">
              Registered User
            </span>
          </div>
          <p className="text-muted m-0 small mb-2">@{user?.username || "user"}</p>
          <span className="badge bg-primary text-white rounded-pill px-3 py-1">
            Customer Account
          </span>
        </div>
        {onEdit && (
          <button onClick={onEdit} className="btn btn-outline-primary rounded-pill px-4 fw-semibold">
            <i className="bi bi-pencil-square me-1"></i> Edit Details
          </button>
        )}
      </div>

      <h5 className="fw-bold mb-3 text-dark">
        <i className="bi bi-person-vcard text-primary me-2"></i> Account Details
      </h5>

      <div className="row g-3">
        <div className="col-md-6">
          <div className="p-3 bg-light rounded-3 border">
            <small className="text-muted d-block text-uppercase fw-semibold" style={{ fontSize: "0.75rem" }}>
              Username
            </small>
            <span className="fw-bold text-dark">{user?.username || "N/A"}</span>
          </div>
        </div>

        <div className="col-md-6">
          <div className="p-3 bg-light rounded-3 border">
            <small className="text-muted d-block text-uppercase fw-semibold" style={{ fontSize: "0.75rem" }}>
              First Name
            </small>
            <span className="fw-bold text-dark">{firstName || "N/A"}</span>
          </div>
        </div>

        <div className="col-md-6">
          <div className="p-3 bg-light rounded-3 border">
            <small className="text-muted d-block text-uppercase fw-semibold" style={{ fontSize: "0.75rem" }}>
              Last Name
            </small>
            <span className="fw-bold text-dark">{lastName || "N/A"}</span>
          </div>
        </div>

        <div className="col-md-6">
          <div className="p-3 bg-light rounded-3 border">
            <small className="text-muted d-block text-uppercase fw-semibold" style={{ fontSize: "0.75rem" }}>
              Email Address
            </small>
            <span className="fw-bold text-dark">{user?.email || "N/A"}</span>
          </div>
        </div>

        <div className="col-md-6">
          <div className="p-3 bg-light rounded-3 border">
            <small className="text-muted d-block text-uppercase fw-semibold" style={{ fontSize: "0.75rem" }}>
              Contact Number
            </small>
            <span className="fw-bold text-dark">{user?.contactnumber || "N/A"}</span>
          </div>
        </div>

        <div className="col-md-6">
          <div className="p-3 bg-light rounded-3 border">
            <small className="text-muted d-block text-uppercase fw-semibold" style={{ fontSize: "0.75rem" }}>
              Account Role
            </small>
            <span className="fw-bold text-dark">Customer / User</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileCard;