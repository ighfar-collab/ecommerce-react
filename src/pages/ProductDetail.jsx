import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import api from "../services/api";
import "./ProductDetail.css";

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);

  const backendUrl = "http://127.0.0.1:8000";

  const getImageUrl = (image) => {
    if (!image) return "/no-image.png";

    if (image.startsWith("http")) {
      return image;
    }

    return `${backendUrl}/storage/${image.replace(/^\/?storage\//, "")}`;
  };

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/products/${id}`);

        setProduct(response.data.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Gagal mengambil detail produk."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!product || Number(product.stock) <= 0) return;

    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
  };

  if (loading) {
    return (
      <div className="product-detail-loading">
        <div className="spinner-border text-primary" />
        <p>Memuat detail produk...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container py-5 text-center">
        <i className="bi bi-exclamation-circle display-3 text-danger" />

        <h4 className="mt-3">
          {error || "Produk tidak ditemukan"}
        </h4>

        <button
          className="btn btn-primary mt-3"
          onClick={() => navigate("/")}
        >
          Kembali ke Beranda
        </button>
      </div>
    );
  }

  const stock = Number(product.stock || 0);

  return (
    <div className="product-detail-page">
      <div className="container">

        {/* Breadcrumb */}
        <div className="product-breadcrumb">
          <span onClick={() => navigate("/")}>Home</span>
          <i className="bi bi-chevron-right" />
          <span>Products</span>
          <i className="bi bi-chevron-right" />
          <strong>{product.name}</strong>
        </div>

        <div className="row g-5">

          {/* Product Image */}
          <div className="col-lg-6">
            <div className="product-detail-image">
              <img
                src={getImageUrl(
                  product.image_url || product.image
                )}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.src = "/no-image.png";
                }}
              />
            </div>
          </div>

          {/* Product Information */}
          <div className="col-lg-6">
            <div className="product-detail-info">

              <span className="product-detail-category">
                {product.category?.name ||
                  product.category ||
                  "General"}
              </span>

              <h1>{product.name}</h1>

              <div className="product-detail-rating">
                <i className="bi bi-star-fill" />
                <i className="bi bi-star-fill" />
                <i className="bi bi-star-fill" />
                <i className="bi bi-star-fill" />
                <i className="bi bi-star" />
                <span>Product</span>
              </div>

              <h2 className="product-detail-price">
                Rp {Number(product.price || 0).toLocaleString("id-ID")}
              </h2>

              <div className="product-detail-description">
                <h5>Deskripsi Produk</h5>

                <p>
                  {product.description ||
                    "Belum ada deskripsi untuk produk ini."}
                </p>
              </div>

              <div className="product-detail-stock">
                <i className="bi bi-box-seam me-2" />

                {stock > 0 ? (
                  <span className="text-success">
                    Stok tersedia: {stock}
                  </span>
                ) : (
                  <span className="text-danger">
                    Stok habis
                  </span>
                )}
              </div>

              <div className="product-detail-divider" />

              {/* Quantity */}
              <div className="quantity-wrapper">
                <label>Jumlah Produk</label>

                <div className="quantity-control">
                  <button
                    type="button"
                    disabled={quantity <= 1}
                    onClick={() =>
                      setQuantity((prev) => Math.max(1, prev - 1))
                    }
                  >
                    <i className="bi bi-dash" />
                  </button>

                  <span>{quantity}</span>

                  <button
                    type="button"
                    disabled={quantity >= stock}
                    onClick={() =>
                      setQuantity((prev) =>
                        Math.min(stock, prev + 1)
                      )
                    }
                  >
                    <i className="bi bi-plus" />
                  </button>
                </div>
              </div>

              {/* Add to Cart */}
              <div className="product-detail-actions">
                <button
                  className="btn-add-cart"
                  disabled={stock <= 0}
                  onClick={handleAddToCart}
                >
                  <i className="bi bi-cart-plus me-2" />
                  Tambah ke Keranjang
                </button>

                <button
                  className="btn-back"
                  onClick={() => navigate("/")}
                >
                  <i className="bi bi-arrow-left" />
                </button>
              </div>

              <div className="product-detail-benefits">
                <div>
                  <i className="bi bi-truck" />
                  <span>Pengiriman tersedia</span>
                </div>

                <div>
                  <i className="bi bi-shield-check" />
                  <span>Belanja aman dan nyaman</span>
                </div>

                <div>
                  <i className="bi bi-arrow-repeat" />
                  <span>Layanan pelanggan</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
