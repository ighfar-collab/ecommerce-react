
import React, { useEffect, useState } from "react";
import api from "../services/api";
import "./SalesReport.css";

function SalesReport() {
  // =====================================
  // DATE
  // =====================================

  const getLocalDate = () => {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const today = getLocalDate();

  const [startDate, setStartDate] = useState(
    `${today.slice(0, 7)}-01`
  );

  const [endDate, setEndDate] = useState(today);

  // =====================================
  // STATES
  // =====================================

  const [orders, setOrders] = useState([]);

  const [summary, setSummary] = useState({
    total_sales: 0,
    total_transactions: 0,
    total_items: 0,
    paid_orders: 0,
    pending_orders: 0,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // =====================================
  // FORMAT CURRENCY
  // =====================================

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(Number(value) || 0);
  };

  // =====================================
  // FORMAT DATE
  // =====================================

  const formatDate = (value) => {
    if (!value) return "-";

    const date = String(value).slice(0, 10);

    const [year, month, day] = date.split("-");

    if (!year || !month || !day) return "-";

    return `${day}-${month}-${year}`;
  };

  // =====================================
  // FETCH REPORT
  // =====================================

  const fetchReport = async () => {
    if (!startDate || !endDate) {
      setError("Please select report dates.");
      return;
    }

    if (startDate > endDate) {
      setError("Start date cannot exceed end date.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.get("/sales-report", {
        params: {
          start_date: startDate,
          end_date: endDate,
        },
      });

      console.log("Sales Report API:", response.data);

      const result = response.data;

      if (!result.success) {
        throw new Error("Unable to retrieve sales report.");
      }

      // Orders
      const reportOrders = Array.isArray(result.data)
        ? result.data
        : Array.isArray(result.data?.data)
          ? result.data.data
          : [];

      setOrders(reportOrders);

      // Summary
      setSummary({
        total_sales: Number(result.summary?.total_sales) || 0,

        total_transactions:
          Number(result.summary?.total_transactions) || 0,

        total_items:
          Number(result.summary?.total_items) || 0,

        paid_orders:
          Number(result.summary?.paid_orders) || 0,

        pending_orders:
          Number(result.summary?.pending_orders) || 0,
      });

    } catch (err) {
      console.error("Sales Report Error:", err);

      setOrders([]);

      setSummary({
        total_sales: 0,
        total_transactions: 0,
        total_items: 0,
        paid_orders: 0,
        pending_orders: 0,
      });

      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to load sales report."
      );

    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // INITIAL LOAD
  // =====================================

  useEffect(() => {
    fetchReport();
  }, []);

  // =====================================
  // EXPORT EXCEL
  // =====================================

  const exportExcel = async () => {
    try {
      setLoading(true);

      const response = await api.get(
        "/sales-report/export-excel",
        {
          params: {
            start_date: startDate,
            end_date: endDate,
          },
          responseType: "blob",
        }
      );

      const blob = new Blob(
        [response.data],
        {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }
      );

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;
      link.download = `sales-report-${startDate}-${endDate}.xlsx`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

    } catch (err) {
      console.error("Excel Export Error:", err);
      alert("Failed to export Excel.");
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // EXPORT PDF
  // =====================================

  const exportPDF = async () => {
    try {
      setLoading(true);

      const response = await api.get(
        "/sales-report/export-pdf",
        {
          params: {
            start_date: startDate,
            end_date: endDate,
          },
          responseType: "blob",
        }
      );

      const blob = new Blob(
        [response.data],
        {
          type: "application/pdf",
        }
      );

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;
      link.download = `sales-report-${startDate}-${endDate}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

    } catch (err) {
      console.error("PDF Export Error:", err);
      alert("Failed to export PDF.");
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // MONTHLY SALES CHART
  // =====================================

  const monthlySales = {};

  orders.forEach((order) => {
    if (order.payment_status !== "Paid") return;

    const date = String(order.order_date || "");

    if (date.length < 7) return;

    const month = date.slice(0, 7);

    monthlySales[month] =
      (monthlySales[month] || 0) +
      Number(order.total_price || 0);
  });

  const chartData = Object.entries(monthlySales)
    .sort(([a], [b]) => a.localeCompare(b));

  const maxSales = Math.max(
    ...chartData.map((item) => item[1]),
    1
  );

  // =====================================
  // RENDER
  // =====================================

  return (
    <div className="sales-report-page">

      {/* HEADER */}
      <div className="sales-header">

        <div>
          <h2>Sales Report</h2>

          <p>
            Monitor and analyze your store sales performance.
          </p>
        </div>

        <div className="sales-export-buttons">

          <button
            className="btn btn-success"
            onClick={exportExcel}
            disabled={loading}
          >
            <i className="bi bi-file-earmark-excel me-2"></i>
            Export Excel
          </button>

          <button
            className="btn btn-danger"
            onClick={exportPDF}
            disabled={loading}
          >
            <i className="bi bi-file-earmark-pdf me-2"></i>
            Export PDF
          </button>

        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {/* DATE FILTER */}
      <div className="card border-0 shadow-sm mb-4">

        <div className="card-body">

          <h5 className="fw-bold mb-3">
            <i className="bi bi-calendar-range me-2"></i>
            Report Period
          </h5>

          <div className="row g-3 align-items-end">

            <div className="col-md-4">

              <label className="form-label">
                Start Date
              </label>

              <input
                type="date"
                className="form-control"
                value={startDate}
                max={endDate}
                onChange={(e) => setStartDate(e.target.value)}
              />

            </div>

            <div className="col-md-4">

              <label className="form-label">
                End Date
              </label>

              <input
                type="date"
                className="form-control"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
              />

            </div>

            <div className="col-md-4">

              <button
                className="btn btn-primary w-100"
                onClick={fetchReport}
                disabled={loading}
              >
                <i className="bi bi-search me-2"></i>

                {loading ? "Loading..." : "Generate Report"}
              </button>

            </div>

          </div>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="row g-3 mb-4">

        <div className="col-md-4">

          <div className="card sales-summary-card border-0 shadow-sm h-100">

            <div className="card-body">

              <div className="sales-card-icon bg-primary-subtle text-primary">
                <i className="bi bi-currency-dollar"></i>
              </div>

              <p className="text-muted mb-2">
                Total Sales
              </p>

              <h4 className="fw-bold text-primary">
                {formatCurrency(summary.total_sales)}
              </h4>

              <small className="text-muted">
                Paid orders only
              </small>

            </div>
          </div>
        </div>

        <div className="col-md-4">

          <div className="card sales-summary-card border-0 shadow-sm h-100">

            <div className="card-body">

              <div className="sales-card-icon bg-success-subtle text-success">
                <i className="bi bi-cart-check"></i>
              </div>

              <p className="text-muted mb-2">
                Total Transactions
              </p>

              <h4 className="fw-bold">
                {summary.total_transactions}
              </h4>

              <small className="text-muted">
                All orders
              </small>

            </div>
          </div>
        </div>

        <div className="col-md-4">

          <div className="card sales-summary-card border-0 shadow-sm h-100">

            <div className="card-body">

              <div className="sales-card-icon bg-warning-subtle text-warning">
                <i className="bi bi-box-seam"></i>
              </div>

              <p className="text-muted mb-2">
                Items Sold
              </p>

              <h4 className="fw-bold">
                {summary.total_items}
              </h4>

              <small className="text-muted">
                Paid order quantities
              </small>

            </div>
          </div>
        </div>

      </div>

      {/* PAYMENT SUMMARY */}
      <div className="row g-3 mb-4">

        <div className="col-md-6">

          <div className="card border-0 shadow-sm">

            <div className="card-body d-flex justify-content-between align-items-center">

              <div>
                <p className="text-muted mb-1">
                  Paid Orders
                </p>

                <h4 className="fw-bold text-success mb-0">
                  {summary.paid_orders}
                </h4>
              </div>

              <i className="bi bi-check-circle-fill fs-1 text-success"></i>

            </div>
          </div>
        </div>

        <div className="col-md-6">

          <div className="card border-0 shadow-sm">

            <div className="card-body d-flex justify-content-between align-items-center">

              <div>
                <p className="text-muted mb-1">
                  Pending Orders
                </p>

                <h4 className="fw-bold text-warning mb-0">
                  {summary.pending_orders}
                </h4>
              </div>

              <i className="bi bi-clock-history fs-1 text-warning"></i>

            </div>
          </div>
        </div>

      </div>

      {/* MONTHLY SALES CHART */}
      <div className="card border-0 shadow-sm mb-4">

        <div className="card-header bg-white py-3">

          <h5 className="fw-bold mb-0">
            <i className="bi bi-bar-chart me-2"></i>
            Sales Performance
          </h5>

        </div>

        <div className="card-body">

          {chartData.length === 0 ? (

            <div className="text-center text-muted py-5">
              No paid sales data available for this period.
            </div>

          ) : (

            <div className="monthly-sales-chart">

              {chartData.map(([month, amount]) => (

                <div className="monthly-sales-item" key={month}>

                  <div className="monthly-sales-value">
                    {formatCurrency(amount)}
                  </div>

                  <div className="monthly-sales-bar-container">

                    <div
                      className="monthly-sales-bar"
                      style={{
                        height: `${Math.max(
                          (amount / maxSales) * 180,
                          8
                        )}px`,
                      }}
                    />

                  </div>

                  <div className="monthly-sales-label">
                    {month}
                  </div>

                </div>

              ))}

            </div>

          )}

        </div>
      </div>

      {/* TRANSACTION TABLE */}
      <div className="card border-0 shadow-sm mb-4">

        <div className="card-header bg-white py-3">

          <div className="d-flex justify-content-between align-items-center">

            <h5 className="fw-bold mb-0">
              Sales Transactions
            </h5>

            <span className="badge bg-primary">
              {orders.length} Records
            </span>

          </div>

        </div>

        <div className="card-body">

          <div className="table-responsive">

            <table className="table table-hover align-middle">

              <thead className="table-light">

                <tr>
                  <th>No.</th>
                  <th>Order Number</th>
                  <th>Date</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Order Status</th>
                </tr>

              </thead>

              <tbody>

                {loading ? (

                  <tr>
                    <td colSpan="9" className="text-center py-5">
                      <div className="spinner-border text-primary"></div>
                      <p className="mt-2 mb-0">
                        Loading sales report...
                      </p>
                    </td>
                  </tr>

                ) : orders.length === 0 ? (

                  <tr>
                    <td
                      colSpan="9"
                      className="text-center text-muted py-5"
                    >
                      <i className="bi bi-inbox fs-1 d-block mb-2"></i>
                      No sales transactions found.
                    </td>
                  </tr>

                ) : (

                  orders.map((order, index) => (

                    <tr key={order.id || index}>

                      <td>{index + 1}</td>

                      <td className="fw-semibold">
                        {order.order_number || `#${order.id}`}
                      </td>

                      <td>
                        {formatDate(order.order_date)}
                      </td>

                      <td>
                        {order.customer?.name || "-"}
                      </td>

                      <td>
                        {order.product?.name || "-"}
                      </td>

                      <td>
                        {Number(order.quantity) || 0}
                      </td>

                      <td className="fw-semibold">
                        {formatCurrency(order.total_price)}
                      </td>

                      <td>

                        <span
                          className={`badge ${
                            order.payment_status === "Paid"
                              ? "bg-success"
                              : "bg-warning text-dark"
                          }`}
                        >
                          {order.payment_status || "-"}
                        </span>

                      </td>

                      <td>

                        <span className="badge bg-primary">
                          {order.order_status || "-"}
                        </span>

                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="text-muted small text-end mb-3">
        Sales Report | ShopPro
      </div>

    </div>
  );
}

export default SalesReport;
