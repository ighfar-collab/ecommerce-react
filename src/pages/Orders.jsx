
import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api from "../services/api";

function Orders() {
  const location = useLocation();

  const [email, setEmail] = useState(
    location.state?.email || ""
  );

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(
    location.state?.success || ""
  );

  // FETCH ORDERS BY CUSTOMER EMAIL
  const fetchOrders = async (e) => {
    if (e) e.preventDefault();

    if (!email.trim()) {
      setError("Masukkan email terlebih dahulu.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setOrders([]);
      setSearched(false);

      const response = await api.get("/my-orders", {
        params: {
          email: email.trim(),
        },
      });

      const result =
        response.data?.data ?? response.data;

      const orderList = Array.isArray(result)
        ? result
        : Array.isArray(result?.data)
        ? result.data
        : [];

      setOrders(orderList);
      setSearched(true);

    } catch (err) {
      console.error("FETCH MY ORDERS ERROR:", err);

      setError(
        err.response?.data?.message ||
        "Gagal mengambil riwayat pesanan."
      );
    } finally {
      setLoading(false);
    }
  };

  // AUTO FETCH AFTER CHECKOUT
  useEffect(() => {
    if (location.state?.email) {
      fetchOrders();
    }
  }, []);

  const formatPrice = (price) => {
    return `Rp ${Number(price || 0).toLocaleString("id-ID")}`;
  };

  const getStatusClass = (status) => {
    switch (String(status || "").toLowerCase()) {
      case "completed":
      case "paid":
        return "bg-success";

      case "processing":
        return "bg-primary";

      case "shipped":
        return "bg-info text-dark";

      case "cancelled":
      case "failed":
        return "bg-danger";

      default:
        return "bg-warning text-dark";
    }
  };

  return (
    <div className="container py-5">

      <div className="mb-4">
        <h2 className="fw-bold mb-1">My Orders</h2>
        <p className="text-muted">
          Masukkan email yang digunakan saat checkout
          untuk melihat riwayat pesanan.
        </p>
      </div>

      {/* SEARCH CUSTOMER */}
      <div className="card border-0 shadow-sm p-4 mb-4">
        <form onSubmit={fetchOrders}>
          <label className="form-label fw-semibold">
            Email Address
          </label>

          <div className="d-flex gap-2 flex-wrap">
            <input
              type="email"
              className="form-control"
              placeholder="customer@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ minWidth: "220px" }}
            />

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Searching..." : "Find Orders"}
            </button>
          </div>
        </form>
      </div>

      {success && (
        <div className="alert alert-success">
          {success}
          <button
            type="button"
            className="btn-close float-end"
            onClick={() => setSuccess("")}
          />
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary"></div>
          <p className="text-muted mt-2">
            Loading orders...
          </p>
        </div>
      ) : searched && orders.length === 0 ? (
        <div className="text-center py-5">
          <i className="bi bi-bag-x fs-1 text-muted"></i>
          <h5 className="mt-3">No orders found</h5>
          <p className="text-muted">
            Belum ada pesanan untuk email tersebut.
          </p>
          <Link to="/" className="btn btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        orders.map((order) => (
          <div
            className="card p-4 mb-3 shadow-sm border-0"
            key={order.id}
          >
            <div className="d-flex justify-content-between flex-wrap gap-2">
              <div>
                <h5 className="fw-bold mb-1">
                  {order.order_number || `ORD-${order.id}`}
                </h5>

                <small className="text-muted">
                  {String(
                    order.order_date || order.created_at || ""
                  ).slice(0, 10)}
                </small>
              </div>

              <span className={`badge ${getStatusClass(order.order_status)}`}>
                {order.order_status || "Pending"}
              </span>
            </div>

            <hr />

            <p className="mb-2">
              Customer: <strong>{order.customer?.name || "-"}</strong>
            </p>

            <p className="mb-2">
              Product: <strong>{order.product?.name || "-"}</strong>
            </p>

            <p className="mb-2">
              Quantity: <strong>{order.quantity}</strong>
            </p>

            <p className="mb-2">
              Payment Status:{" "}
              <span className={`badge ${getStatusClass(order.payment_status)}`}>
                {order.payment_status || "Pending"}
              </span>
            </p>

            <hr />

            <div className="d-flex justify-content-between">
              <span>Total Payment</span>

              <strong className="text-primary fs-5">
                {formatPrice(
                  order.total_price ??
                  Number(order.product?.price || 0) *
                    Number(order.quantity || 0)
                )}
              </strong>
            </div>
          </div>
        ))
      )}

      {!searched && !loading && (
        <div className="text-center text-muted py-4">
          <i className="bi bi-receipt fs-1"></i>
          <p className="mt-2">
            Masukkan email untuk melihat pesanan.
          </p>
        </div>
      )}

    </div>
  );
}

export default Orders;
