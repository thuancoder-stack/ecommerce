import React from "react";

const AdminHeader = ({ icon, title, right }) => {
  return (
    <div
      className="d-flex align-items-center justify-content-between mb-4"
      style={{ minHeight: 56 }}
    >
      <h3 className="fw-bold mb-0 d-flex align-items-center gap-2">
        <span>{icon}</span>
        {title}
      </h3>
      {right}
    </div>
  );
};

export default AdminHeader;
