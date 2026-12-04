
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import api from "../services/api";

function TransactionHistory() {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({
    total_transactions: 0,
    total_revenue: 0,
    total_paid: 0,
    total_pending: 0,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({
    start_date: "",
    end_date: "",
    payment_status: "",
    search: "",
  });

  // Format Rupiah
  const formatCurrency = (value) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(Number(value || 0));
  };

  // Format tanggal
  const formatDate = (value) => {
    if (!value) return "-";

    const date = new Date(value + "T00:00:00");

    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  // Ambil data transaksi
  const fetchTransactions = async (customFilters = filters) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/transactions", {
        params: customFilters,
      });

      if (response.data.success) {
        setTransactions(response.data.data || []);

        setSummary({
          total_transactions:
            response.data.summary?.total_transactions || 0,
          total_revenue:
            response.data.summary?.total_revenue || 0,
          total_paid:
            response.data.summary?.total_paid || 0,
          total_pending:
            response.data.summary?.total_pending || 0,
        });
      }
    } catch (err) {
      console.error("Transaction error:", err);

      setError(
        err.response?.data?.message ||
        "Gagal mengambil data transaksi."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  // Update filter
  const handleFilterChange = (e) => {
    const { name, value } = e.target;

    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Terapkan filter
  const applyFilter = () => {
    if (
      filters.start_date &&
      filters.end_date &&
      filters.start_date > filters.end_date
    ) {
      alert("Tanggal mulai tidak boleh melebihi tanggal akhir.");
      return;
    }

    fetchTransactions(filters);
  };

  // Reset filter
  const resetFilter = () => {
    const emptyFilters = {
      start_date: "",
      end_date: "",
      payment_status: "",
      search: "",
    };

    setFilters(emptyFilters);
    fetchTransactions(emptyFilters);
  };

  // Export PDF
  const exportPDF = () => {
    if (transactions.length === 0) {
      alert("Tidak ada transaksi untuk diekspor.");
      return;
    }

    const doc = new jsPDF("landscape");

    doc.setFontSize(20);
    doc.text("SHOPPRO", 14, 18);

    doc.setFontSize(13);
    doc.text("LAPORAN RIWAYAT TRANSAKSI", 14, 27);

    doc.setFontSize(9);
    doc.text(
      `Periode: ${filters.start_date || "Semua"} - ${
        filters.end_date || "Semua"
      }`,
      14,
      35
    );

    doc.text(
      `Total Transaksi: ${summary.total_transactions}`,
      14,
      42
    );

    doc.text(
      `Total Omzet Dibayar: ${formatCurrency(summary.total_revenue)}`,
      14,
      49
    );

    autoTable(doc, {
      startY: 56,
      head: [[
        "No",
        "Nomor Pesanan",
        "Pelanggan",
        "Produk",
        "Tanggal",
        "Jumlah",
        "Total",
        "Pembayaran",
        "Status Pesanan",
      ]],

      body: transactions.map((item, index) => [
        index + 1,
        item.order_number,
        item.customer?.name || "-",
        item.product?.name || "-",
        item.order_date,
        item.quantity,
        formatCurrency(item.total_price),
        item.payment_status,
        item.order_status,
      ]),

      styles: {
        fontSize: 8,
        cellPadding: 3,
      },

      headStyles: {
        fillColor: [33, 37, 41],
      },

      margin: {
        left: 14,
        right: 14,
      },
    });

    doc.save("shoppro-transaction-report.pdf");
  };

  // Export Excel
  const exportExcel = () => {
    if (transactions.length === 0) {
      alert("Tidak ada transaksi untuk diekspor.");
      return;
    }

    const data = transactions.map((item, index) => ({
      No: index + 1,
      "Nomor Pesanan": item.order_number,
      Pelanggan: item.customer?.name || "-",
      Produk: item.product?.name || "-",
      Tanggal: item.order_date,
      Jumlah: item.quantity,
      "Total Harga": Number(item.total_price),
      "Status Pembayaran": item.payment_status,
      "Status Pesanan": item.order_status,
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);

    worksheet["!cols"] = [
      { wch: 8 },
      { wch: 20 },
      { wch: 25 },
      { wch: 25 },
      { wch: 15 },
      { wch: 10 },
      { wch: 18 },
      { wch: 20 },
      { wch: 20 },
    ];

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Riwayat Transaksi"
    );

    XLSX.writeFile(
      workbook,
      "shoppro-transaction-report.xlsx"
    );
  };

  // Warna badge status
  const paymentBadge = (status) => {
    switch (status) {
      case "Paid":
        return "bg-success";

      case "Pending":
        return "bg-warning text-dark";

      case "Failed":
        return "bg-danger";

      default:
        return "bg-secondary";
    }
  };

  const orderBadge = (status) => {
    switch (status) {
      case "Completed":
        return "bg-success";

      case "Processing":
        return "bg-primary";

      case "Pending":
        return "bg-warning text-dark";

      case "Cancelled":
        return "bg-danger";

      default:
        return "bg-secondary";
    }
  };

  return (
    <div className="container-fluid py-4">

      {/* Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
        <div>
          <h3 className="fw-bold mb-1">
            Riwayat Transaksi
          </h3>

          <p className="text-muted mb-0">
            Kelola dan pantau seluruh transaksi ShopPro.
          </p>
        </div>

        <div className="d-flex gap-2 mt-3 mt-md-0">
          <button
            className="btn btn-danger"
            onClick={exportPDF}
            disabled={loading || transactions.length === 0}
          >
            <i className="bi bi-file-pdf me-1"></i>
            Export PDF
          </button>

          <button
            className="btn btn-success"
            onClick={exportExcel}
            disabled={loading || transactions.length === 0}
          >
            <i className="bi bi-file-excel me-1"></i>
            Export Excel
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="row g-3 mb-4">

        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-muted small">
                Total Transaksi
              </div>

              <h3 className="fw-bold mb-0">
                {summary.total_transactions}
              </h3>

              <i className="bi bi-receipt fs-3 text-primary"></i>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-muted small">
                Total Omzet Dibayar
              </div>

              <h4 className="fw-bold text-success mb-0">
                {formatCurrency(summary.total_revenue)}
              </h4>

              <i className="bi bi-cash-stack fs-3 text-success"></i>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-muted small">
                Transaksi Paid
              </div>

              <h3 className="fw-bold text-success mb-0">
                {summary.total_paid}
              </h3>

              <i className="bi bi-check-circle fs-3 text-success"></i>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-muted small">
                Transaksi Pending
              </div>

              <h3 className="fw-bold text-warning mb-0">
                {summary.total_pending}
              </h3>

              <i className="bi bi-clock-history fs-3 text-warning"></i>
            </div>
          </div>
        </div>

      </div>

      {/* Filter */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-white py-3">
          <h5 className="mb-0 fw-bold">
            Filter Transaksi
          </h5>
        </div>

        <div className="card-body">
          <div className="row g-3">

            <div className="col-md-3">
              <label className="form-label">
                Tanggal Mulai
              </label>

              <input
                type="date"
                name="start_date"
                className="form-control"
                value={filters.start_date}
                onChange={handleFilterChange}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">
                Tanggal Akhir
              </label>

              <input
                type="date"
                name="end_date"
                className="form-control"
                value={filters.end_date}
                onChange={handleFilterChange}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">
                Status Pembayaran
              </label>

              <select
                name="payment_status"
                className="form-select"
                value={filters.payment_status}
                onChange={handleFilterChange}
              >
                <option value="">Semua Status</option>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>
            </div>

            <div className="col-md-3">
              <label className="form-label">
                Cari Transaksi
              </label>

              <input
                type="text"
                name="search"
                className="form-control"
                placeholder="Nomor pesanan / pelanggan"
                value={filters.search}
                onChange={handleFilterChange}
              />
            </div>

            <div className="col-12 d-flex gap-2">
              <button
                className="btn btn-primary"
                onClick={applyFilter}
                disabled={loading}
              >
                <i className="bi bi-search me-1"></i>
                Terapkan Filter
              </button>

              <button
                className="btn btn-outline-secondary"
                onClick={resetFilter}
                disabled={loading}
              >
                Reset
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="alert alert-danger">
          {error}

          <button
            className="btn btn-sm btn-outline-danger ms-3"
            onClick={() => fetchTransactions()}
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Table */}
      <div className="card border-0 shadow-sm">

        <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 className="mb-0 fw-bold">
            Data Transaksi
          </h5>

          <span className="badge bg-primary">
            {transactions.length} Transaksi
          </span>
        </div>

        <div className="table-responsive">

          <table className="table table-hover align-middle mb-0">

            <thead className="table-light">
              <tr>
                <th>No</th>
                <th>Nomor Pesanan</th>
                <th>Pelanggan</th>
                <th>Produk</th>
                <th>Tanggal</th>
                <th>Jumlah</th>
                <th>Total</th>
                <th>Pembayaran</th>
                <th>Status Pesanan</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="10" className="text-center py-5">
                    <div className="spinner-border text-primary"></div>
                    <p className="mt-2 mb-0">
                      Memuat transaksi...
                    </p>
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan="10" className="text-center py-5">
                    <i className="bi bi-inbox fs-1 text-muted"></i>
                    <p className="text-muted mt-2 mb-0">
                      Belum ada transaksi.
                    </p>
                  </td>
                </tr>
              ) : (
                transactions.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>

                    <td className="fw-semibold">
                      {item.order_number}
                    </td>

                    <td>
                      {item.customer?.name || "-"}
                    </td>

                    <td>
                      {item.product?.name || "-"}
                    </td>

                    <td>
                      {formatDate(item.order_date)}
                    </td>

                    <td>{item.quantity}</td>

                    <td className="fw-semibold">
                      {formatCurrency(item.total_price)}
                    </td>

                    <td>
                      <span className={`badge ${paymentBadge(item.payment_status)}`}>
                        {item.payment_status}
                      </span>
                    </td>

                    <td>
                      <span className={`badge ${orderBadge(item.order_status)}`}>
                        {item.order_status}
                      </span>
                    </td>

                    <td>
                      <Link
                        to={`/orders/${item.id}`}
                        className="btn btn-sm btn-outline-primary"
                      >
                        <i className="bi bi-eye"></i>
                        Detail
                      </Link>
                    </td>
                  </tr>
                ))
              )}

            </tbody>
          </table>

        </div>
      </div>

      {/* Footer */}
      <div className="text-muted small mt-3">
        Menampilkan {transactions.length} transaksi.
      </div>

    </div>
  );
}

export default TransactionHistory;
