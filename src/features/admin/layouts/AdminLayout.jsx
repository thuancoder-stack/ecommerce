import { Outlet } from "react-router-dom";
import AdminSidebar from "../../../components/AdminSidebar.jsx";

export default function AdminLayout() {
  return (
    <div className="container-fluid py-4">
      <div className="row g-4">
        <aside className="col-12 col-lg-3 col-xl-2">
          <AdminSidebar />
        </aside>

        <main className="col-12 col-lg-9 col-xl-10">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
