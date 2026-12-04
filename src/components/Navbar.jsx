
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();
  const { totalItems } = useCart();
  const { wishlist } = useWishlist();

  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const closeMenus = () => {
    setMenuOpen(false);
    setUserMenuOpen(false);
  };

  const handleLogout = async () => {
    try {
      await logout();
      closeMenus();
      navigate("/login");
    } catch (error) {
      console.error("Gagal logout:", error);
    }
  };

  const linkClass = ({ isActive }) =>
    `shop-nav-link${isActive ? " active" : ""}`;

  return (
    <nav className="shop-navbar">
      <div className="shop-navbar-container">

        {/* Brand */}
        <NavLink
          to="/"
          className="shop-navbar-brand"
          onClick={closeMenus}
        >
          SHOP<span>PRO</span>
        </NavLink>

        {/* Mobile menu button */}
        <button
          type="button"
          className="shop-navbar-toggle"
          aria-label="Buka atau tutup menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <i className={`bi ${menuOpen ? "bi-x-lg" : "bi-list"}`} />
        </button>

        {/* Navigation */}
        <div className={`shop-navbar-content${menuOpen ? " open" : ""}`}>
          <div className="shop-navbar-links">
            <NavLink
              to="/"
              end
              className={linkClass}
              onClick={closeMenus}
            >
              Home
            </NavLink>

            {isAuthenticated && (
              <NavLink
                to="/orders"
                className={linkClass}
                onClick={closeMenus}
              >
                My Orders
              </NavLink>
            )}

            <NavLink
              to="/wishlist"
              className={linkClass}
              onClick={closeMenus}
            >
              <i className="bi bi-heart me-1" />
              Wishlist
              <span className="shop-nav-badge wishlist-badge">
                {wishlist.length}
              </span>
            </NavLink>
          </div>

          {/* Right-side actions */}
          <div className="shop-navbar-actions">

            <NavLink
              to="/cart"
              className={({ isActive }) =>
                `shop-cart-button${isActive ? " active" : ""}`
              }
              onClick={closeMenus}
              aria-label={`Keranjang, ${totalItems || 0} barang`}
            >
              <i className="bi bi-cart3" />
              <span>Cart</span>
              <span className="shop-nav-badge cart-badge">
                {totalItems || 0}
              </span>
            </NavLink>

            {isAuthenticated ? (
              <div className="shop-user-menu">
                <button
                  type="button"
                  className="shop-user-button"
                  aria-expanded={userMenuOpen}
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                >
                  <span className="shop-user-avatar">
                    <i className="bi bi-person-fill" />
                  </span>

                  <span className="shop-user-name">
                    {user?.name || "Customer"}
                  </span>

                  <i className="bi bi-chevron-down shop-user-chevron" />
                </button>

                {userMenuOpen && (
                  <div className="shop-user-dropdown">
                    <div className="shop-user-dropdown-info">
                      <strong>{user?.name || "Customer"}</strong>
                      <small>{user?.email || ""}</small>
                    </div>

                    <NavLink
                      to="/profile"
                      className="shop-dropdown-link"
                      onClick={closeMenus}
                    >
                      <i className="bi bi-person me-2" />
                      My Profile
                    </NavLink>

                    <NavLink
                      to="/orders"
                      className="shop-dropdown-link"
                      onClick={closeMenus}
                    >
                      <i className="bi bi-box-seam me-2" />
                      Order History
                    </NavLink>

                    <button
                      type="button"
                      className="shop-dropdown-logout"
                      onClick={handleLogout}
                    >
                      <i className="bi bi-box-arrow-right me-2" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="shop-auth-buttons">
                <NavLink
                  to="/login"
                  className="shop-login-button"
                  onClick={closeMenus}
                >
                  Login
                </NavLink>

                <NavLink
                  to="/register"
                  className="shop-register-button"
                  onClick={closeMenus}
                >
                  Register
                </NavLink>
              </div>
            )}

          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
