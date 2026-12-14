
import React from "react";
import { FaBars } from "react-icons/fa";

const AdminNavbar = ({ admin = {}, setSidebarOpen }) => {
  const adminName = admin?.adminname || "Admin";
  const adminEmail = admin?.adminemail || "Administrator";

  return (
    <header className="admin-header d-flex justify-content-between align-items-center px-3 px-md-4 py-3">
      <div className="d-flex align-items-center gap-3">
        <button
          type="button"
          className="btn text-white d-lg-none"
          onClick={() => setSidebarOpen(true)}
        >
          <FaBars size={20} />
        </button>

        <div>
          <h5 className="mb-1">Admin Dashboard</h5>
          <small className="admin-muted">MOVIX Management</small>
        </div>
      </div>

      <div className="d-flex align-items-center gap-2 gap-md-3">
        <div
          className="admin-profile rounded-circle d-flex align-items-center justify-content-center"
          style={{
            width: "46px",
            height: "46px",
            background: "#f04464",
            color: "#fff",
            fontWeight: "bold"
          }}
        >
          {adminName.charAt(0).toUpperCase()}
        </div>

        <div>
          <h6 className="mb-1">{adminName}</h6>
          <small className="admin-muted">{adminEmail}</small>
        </div>
      </div>
    </header>
  );
};

export default AdminNavbar;
