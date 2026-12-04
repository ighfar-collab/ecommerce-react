
import React, { useEffect, useState } from "react";
import api from "../services/api";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";

import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
  Title
);

function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboard();
  }, []);

  // =========================
  // FETCH DASHBOARD
  // =========================

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/dashboard");

      setDashboard(response.data.data);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
        "Failed to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // FORMAT RUPIAH
  // =========================

  const formatRupiah = (value) => {
    return "Rp " + Number(value || 0).toLocaleString("id-ID");
  };

  // =========================
  // FORMAT DATE
  // =========================

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // =========================
  // LOADING
  // =========================

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary"></div>
        <p className="text-muted mt-3">
          Loading dashboard...
        </p>
      </div>
    );
  }

  // =========================
  // ERROR
  // =========================

  if (error) {
    return (
      <div className="alert alert-danger">
        {error}

        <button
          className="btn btn-sm btn-outline-danger ms-3"
          onClick={fetchDashboard}
        >
          Retry
        </button>
      </div>
    );
  }

  const summary = dashboard?.summary || {};

  const monthlyRevenue = dashboard?.monthly_revenue || [];

  const topProducts = dashboard?.top_products || [];

  const topCustomers = dashboard?.top_customers || [];

  const recentOrders = dashboard?.recent_orders || [];

  // =========================
  // STATISTICS
  // =========================

  const stats = [
    {
      title: "Total Products",
      value: summary.total_products || 0,
      icon: "📦",
      color: "primary",
    },
    {
      title: "Total Orders",
      value: summary.total_orders || 0,
      icon: "🛒",
      color: "success",
    },
    {
      title: "Revenue",
      value: formatRupiah(summary.total_revenue),
      icon: "💰",
      color: "warning",
    },
    {
      title: "Pending Orders",
      value: summary.total_pending || 0,
      icon: "⏳",
      color: "danger",
    },
    {
      title: "Total Customers",
      value: summary.total_customers || 0,
      icon: "👥",
      color: "info",
    },
  ];

  // =========================
  // MONTHLY REVENUE CHART
  // =========================

  const revenueChartData = {
    labels: monthlyRevenue.map((item) => item.month),

    datasets: [
      {
        label: "Revenue",
        data: monthlyRevenue.map(
          (item) => Number(item.revenue)
        ),
        backgroundColor: "#0d6efd",
        borderRadius: 6,
        maxBarThickness: 45,
      },
    ],
  };

  const revenueChartOptions = {
    responsive: true,
    maintainAspectRatio: false,

    plugins: {
      legend: {
        display: false,
      },

      tooltip: {
        callbacks: {
          label: (context) =>
            formatRupiah(context.raw),
        },
      },
    },

    scales: {
      y: {
        beginAtZero: true,

        ticks: {
          callback: (value) =>
            "Rp " + Number(value).toLocaleString("id-ID"),
        },
      },
    },
  };

  // =========================
  // TOP PRODUCTS CHART
  // =========================

  const productChartData = {
    labels: topProducts.map((item) => item.name),

    datasets: [
      {
        label: "Products Sold",
        data: topProducts.map(
          (item) => Number(item.sold_quantity)
        ),
        backgroundColor: "#198754",
        borderRadius: 6,
      },
    ],
  };

  const productChartOptions = {
    indexAxis: "y",
    responsive: true,
    maintainAspectRatio: false,

    plugins: {
      legend: {
        display: false,
      },
    },

    scales: {
      x: {
        beginAtZero: true,
        ticks: {
          precision: 0,
        },
      },
    },
  };

  // =========================
  // ORDER STATUS BADGE
  // =========================

  const getStatusClass = (status) => {
    switch (status) {
      case "Completed":
        return "bg-success";

      case "Pending":
        return "bg-warning text-dark";

      case "Cancelled":
        return "bg-danger";

      case "Processing":
        return "bg-info text-dark";

      default:
        return "bg-secondary";
    }
  };

  // =========================
  // RENDER
  // =========================

  return (
    <div>

      {/* HEADER */}

      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h2 className="fw-bold mb-1">
            Dashboard Overview
          </h2>

          <p className="text-muted mb-0">
            Welcome to SHOPPRO administration.
          </p>
        </div>

        <button
          className="btn btn-outline-primary btn-sm"
          onClick={fetchDashboard}
        >
          🔄 Refresh Dashboard
        </button>
      </div>

      {/* STATISTICS */}

      <div className="row g-4">

        {stats.map((stat) => (
          <div
            className="col-md-6 col-xl-4 col-xxl-3"
            key={stat.title}
          >
            <div className="admin-stat-card h-100">
              <div className="d-flex justify-content-between align-items-center">

                <div>
                  <p className="text-muted mb-2">
                    {stat.title}
                  </p>

                  <h4 className="fw-bold mb-0">
                    {stat.value}
                  </h4>
                </div>

                <span className="fs-1">
                  {stat.icon}
                </span>

              </div>
            </div>
          </div>
        ))}

      </div>

      {/* MONTHLY REVENUE */}

      <div className="card shadow-sm border-0 p-4 mt-4">

        <div className="mb-4">
          <h5 className="fw-bold mb-1">
            Monthly Revenue
          </h5>

          <p className="text-muted small mb-0">
            Revenue from paid orders over the last 12 months.
          </p>
        </div>

        <div style={{ height: "350px" }}>
          <Bar
            data={revenueChartData}
            options={revenueChartOptions}
          />
        </div>

      </div>

      {/* TOP PRODUCTS */}

      <div className="row g-4 mt-1">

        <div className="col-lg-6">

          <div className="card shadow-sm border-0 p-4 h-100">

            <h5 className="fw-bold mb-1">
              Top Selling Products
            </h5>

            <p className="text-muted small">
              Top 5 products based on paid quantity.
            </p>

            {topProducts.length > 0 ? (
              <div style={{ height: "300px" }}>
                <Bar
                  data={productChartData}
                  options={productChartOptions}
                />
              </div>
            ) : (
              <p className="text-muted text-center py-5">
                No product sales available.
              </p>
            )}

          </div>

        </div>

        {/* TOP CUSTOMERS */}

        <div className="col-lg-6">

          <div className="card shadow-sm border-0 p-4 h-100">

            <h5 className="fw-bold mb-1">
              Top Customers
            </h5>

            <p className="text-muted small">
              Top 5 customers by total spending.
            </p>

            <div className="table-responsive">

              <table className="table table-hover align-middle">

                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Orders</th>
                    <th>Total Spent</th>
                  </tr>
                </thead>

                <tbody>

                  {topCustomers.length > 0 ? (
                    topCustomers.map((customer) => (
                      <tr key={customer.id}>

                        <td className="fw-semibold">
                          {customer.name}
                        </td>

                        <td>
                          {customer.total_orders}
                        </td>

                        <td className="fw-semibold">
                          {formatRupiah(customer.total_spent)}
                        </td>

                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="3"
                        className="text-center text-muted py-4"
                      >
                        No customer data available.
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>

            </div>

          </div>

        </div>

      </div>

      {/* RECENT ORDERS */}

      <div className="card shadow-sm border-0 p-4 mt-4">

        <div className="d-flex justify-content-between align-items-center mb-3">

          <h5 className="fw-bold mb-0">
            Recent Orders
          </h5>

          <span className="badge bg-primary">
            Latest 5 Orders
          </span>

        </div>

        <div className="table-responsive">

          <table className="table table-hover align-middle">

            <thead>
              <tr>
                <th>Order Number</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {recentOrders.length > 0 ? (
                recentOrders.map((order) => (
                  <tr key={order.id}>

                    <td className="fw-semibold">
                      {order.order_number}
                    </td>

                    <td>
                      {order.customer?.name || "-"}
                    </td>

                    <td>
                      {formatDate(order.order_date)}
                    </td>

                    <td className="fw-semibold">
                      {formatRupiah(order.total_price)}
                    </td>

                    <td>
                      <span className="badge bg-light text-dark">
                        {order.payment_status || "-"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`badge ${getStatusClass(
                          order.order_status
                        )}`}
                      >
                        {order.order_status || "Unknown"}
                      </span>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center text-muted py-4"
                  >
                    No orders available.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default AdminDashboard;

