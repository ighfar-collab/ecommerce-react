
import React from "react";
import { useNavigate } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import ProductCard from "../components/ProductCard";
import "./Wishlist.css";

function Wishlist() {
  const navigate = useNavigate();

  const {
    wishlist,
    clearWishlist,
  } = useWishlist();

  return (
    <div className="wishlist-page">
      <div className="container">

        <div className="wishlist-header">
          <div>
            <h2>
              <i className="bi bi-heart-fill text-danger me-2" />
              My Wishlist
            </h2>

            <p>
              Daftar produk favorit kamu.
            </p>
          </div>

          {wishlist.length > 0 && (
            <button
              className="btn btn-outline-danger"
              onClick={clearWishlist}
            >
              <i className="bi bi-trash me-2" />
              Clear Wishlist
            </button>
          )}
        </div>

        {wishlist.length === 0 ? (
          <div className="wishlist-empty">

            <i className="bi bi-heart" />

            <h4>Wishlist masih kosong</h4>

            <p>
              Belum ada produk yang kamu favoritkan.
            </p>

            <button
              className="btn btn-primary"
              onClick={() => navigate("/")}
            >
              Mulai Belanja
            </button>

          </div>
        ) : (
          <>
            <div className="wishlist-count">
              {wishlist.length} produk favorit
            </div>

            <div className="row g-4">
              {wishlist.map((product) => (
                <div
                  className="col-6 col-md-4 col-lg-3"
                  key={product.id}
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </>
        )}

      </div>
    </div>
  );
}

export default Wishlist;
