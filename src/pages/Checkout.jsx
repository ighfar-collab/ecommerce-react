
import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function Checkout() {
  const { cart, totalPrice, clearCart } = useCart();
  const { user } = useAuth();

  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // =====================================
  // AUTO FILL USER DATA
  // =====================================

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || user.phone_number || "",
        address: user.address || user.shipping_address || "",
      });
    }
  }, [user]);

  // =====================================
  // HANDLE INPUT
  // =====================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================
  // SUBMIT CHECKOUT
  // =====================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!user) {
      setError("Silakan login terlebih dahulu.");
      return;
    }

    if (cart.length === 0) {
      setError("Your shopping cart is empty.");
      return;
    }

    try {
      setSubmitting(true);

      // 1. VALIDATE FORM
      if (
        !form.name.trim() ||
        !form.email.trim() ||
        !form.phone.trim() ||
        !form.address.trim()
      ) {
        throw new Error("Semua informasi pelanggan wajib diisi.");
      }

      // 2. SEND CHECKOUT TO LARAVEL
      const response = await api.post("/checkout", {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
      });

      console.log("CHECKOUT SUCCESS:", response.data);

      // 3. CLEAR FRONTEND CART
      await clearCart();

      // 4. REDIRECT TO ORDERS
      navigate("/orders", {
        state: {
          success:
            response.data.message ||
            "Pesanan berhasil dibuat!",
          email: form.email.trim(),
        },
      });

    } catch (err) {
      console.error(
        "CHECKOUT ERROR:",
        err.response?.data || err
      );

      const validationErrors = err.response?.data?.errors;

      setError(
        validationErrors
          ? Object.values(validationErrors).flat().join(" ")
          : err.response?.data?.message ||
            err.message ||
            "Gagal membuat pesanan. Silakan coba kembali."
      );

    } finally {
      setSubmitting(false);
    }
  };

  // =====================================
  // EMPTY CART
  // =====================================

  if (cart.length === 0) {
    return (
      <div className="container py-5 text-center">
        <h3>Your cart is empty</h3>

        <Link to="/" className="btn btn-primary mt-3">
          Shop Now
        </Link>
      </div>
    );
  }

  // =====================================
  // CHECKOUT UI
  // =====================================

  return (
    <div className="container py-5">

      <h2 className="fw-bold mb-4">
        Checkout
      </h2>

      <div className="row g-4">

        {/* CUSTOMER INFORMATION */}

        <div className="col-lg-7">
          <div className="card p-4 shadow-sm">

            <h5 className="fw-bold mb-4">
              Customer Information
            </h5>

            <form onSubmit={handleSubmit}>

              <div className="mb-3">
                <label className="form-label">
                  Full Name
                </label>

                <input
                  type="text"
                  name="name"
                  className="form-control"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  className="form-control"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">
                  Phone Number
                </label>

                <input
                  type="tel"
                  name="phone"
                  className="form-control"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">
                  Shipping Address
                </label>

                <textarea
                  name="address"
                  className="form-control"
                  rows="4"
                  value={form.address}
                  onChange={handleChange}
                  required
                />
              </div>

              {error && (
                <div className="alert alert-danger">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-lg w-100"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Processing Order...
                  </>
                ) : (
                  "Place Order"
                )}
              </button>

            </form>
          </div>
        </div>

        {/* ORDER SUMMARY */}

        <div className="col-lg-5">
          <div className="card p-4 shadow-sm">

            <h5 className="fw-bold mb-3">
              Order Summary
            </h5>

            {cart.map((item) => (
              <div
                key={item.id}
                className="d-flex justify-content-between mb-3"
              >
                <span>
                  {item.name} × {item.quantity}
                </span>

                <strong>
                  Rp{" "}
                  {(
                    item.price * item.quantity
                  ).toLocaleString("id-ID")}
                </strong>
              </div>
            ))}

            <hr />

            <div className="d-flex justify-content-between">
              <strong>Total Payment</strong>

              <strong className="text-primary">
                Rp {totalPrice.toLocaleString("id-ID")}
              </strong>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Checkout;
