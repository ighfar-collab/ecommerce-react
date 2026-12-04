
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../context/AuthContext";

import "./ProductCard.css";

function ProductCard({ product }) {
  const navigate = useNavigate();

  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();

  const [loadingCart, setLoadingCart] = useState(false);
  const [loadingWishlist, setLoadingWishlist] = useState(false);

  const wishlisted = isWishlisted(product.id);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    try {
      setLoadingCart(true);
      await addToCart(product);
    } catch (error) {
      alert(error.response?.data?.message || error.message);
    } finally {
      setLoadingCart(false);
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    try {
      setLoadingWishlist(true);
      await toggleWishlist(product);
    } catch (error) {
      alert(error.response?.data?.message || error.message);
    } finally {
      setLoadingWishlist(false);
    }
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(price || 0);

  return (
    <div className="product-card h-100">

      <div className="product-image">
        <img
          src={product.image}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src = "/images/no-image.png";
          }}
        />

        <button
          type="button"
          className={`product-wishlist-btn ${
            wishlisted ? "active" : ""
          }`}
          onClick={handleWishlist}
          disabled={loadingWishlist}
          aria-label={
            wishlisted
              ? "Hapus dari wishlist"
              : "Tambahkan ke wishlist"
          }
          title={
            wishlisted
              ? "Hapus dari Wishlist"
              : "Tambah ke Wishlist"
          }
        >
          {loadingWishlist ? (
            <span className="spinner-border spinner-border-sm" />
          ) : (
            <i
              className={`bi ${
                wishlisted ? "bi-heart-fill" : "bi-heart"
              }`}
            />
          )}
        </button>

        {product.stock <= 0 && (
          <span className="product-stock-badge">
            Stok Habis
          </span>
        )}
      </div>

      <div className="product-card-body">
        <h5 className="product-name">
          {product.name}
        </h5>

        <p className="product-price">
          {formatPrice(product.price)}
        </p>

        <p className="product-stock">
          Stok: {product.stock ?? 0}
        </p>

        <div className="product-card-actions">

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate(`/product/${product.id}`)}
          >
            <i className="bi bi-eye me-1" />
            Detail
          </button>

          <button
            type="button"
            className="btn btn-success"
            onClick={handleAddToCart}
            disabled={loadingCart || product.stock <= 0}
          >
            {loadingCart ? (
              <span className="spinner-border spinner-border-sm" />
            ) : (
              <>
                <i className="bi bi-cart-plus me-1" />
                Cart
              </>
            )}
          </button>

        </div>
      </div>
    </div>
  );
}

export default ProductCard;
