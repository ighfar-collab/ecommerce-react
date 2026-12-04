
import "./AdminLayout.css";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">

        <h3 className="fw-bold mb-4">
          SHOP<span className="text-primary">PRO</span>
        </h3>

        <p className="text-secondary small">ADMIN MENU</p>

        <NavLink
          to="/admin"
          end
          className="admin-link"
        >
          📊 Dashboard
        </NavLink>

        <NavLink
          to="/admin/products"
          className="admin-link"
        >
          📦 Products
        </NavLink>

        <NavLink
          to="/admin/orders"
          className="admin-link"
        >
          🛒 Orders
        </NavLink>

        <NavLink
          to="/admin/customers"
          className="admin-link"
        >
          👥 Customers
        </NavLink>

        <NavLink
          to="/admin/sales-report"
          className="admin-link"
        >
          📈 Sales Report
        </NavLink>

        <hr />

        <NavLink
          to="/"
          className="admin-link"
        >
          🌐 View Store
        </NavLink>

        {/* ADMIN ACCOUNT */}
        <div className="admin-account mt-auto pt-3">
          <hr />

          <small className="text-secondary">
            Logged in as
          </small>

          <div className="fw-bold mb-1">
            {user?.name || "Administrator"}
          </div>

          <span className="badge bg-primary mb-3">
            Admin
          </span>

          <button
            type="button"
            className="btn btn-outline-danger w-100"
            onClick={handleLogout}
          >
            <i className="bi bi-box-arrow-right me-2"></i>
            Logout Admin
          </button>
        </div>

      </aside>

      <main className="admin-main">

        <div className="admin-topbar">
          <h5 className="mb-0">Admin Panel</h5>
          <span className="text-muted">
            Administrator
          </span>
        </div>

        <div className="admin-content">
          <Outlet />
        </div>

      </main>
    </div>
  );
}

export default AdminLayout;
