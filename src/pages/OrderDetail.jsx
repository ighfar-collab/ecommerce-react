
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import api from "../services/api";

function OrderDetail() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      const response = await api.get(`/orders/${id}`);
      setOrder(response.data.data);
    } catch (error) {
      console.error("Gagal mengambil detail pesanan:", error);
      alert("Detail pesanan gagal dimuat");
    } finally {
      setLoading(false);
    }
  };

  const printInvoice = () => {
    if (!order) return;

    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.text("SHOPPRO INVOICE", 14, 20);

    doc.setFontSize(11);
    doc.text(`Order Number: ${order.order_number}`, 14, 35);
    doc.text(`Order Date: ${order.order_date}`, 14, 42);
    doc.text(
      `Customer: ${order.customer?.name || "-"}`,
      14,
      49
    );

    autoTable(doc, {
      startY: 60,
      head: [["Product", "Price", "Quantity", "Total"]],
      body: [[
        order.product?.name || "-",
        formatCurrency(order.price),
        order.quantity,
        formatCurrency(order.total_amount)
      ]]
    });

    const finalY = doc.lastAutoTable.finalY + 15;

    doc.text(
      `Total: ${formatCurrency(order.total_amount)}`,
      14,
      finalY
    );

    doc.text(
      `Payment Status: ${order.payment_status}`,
      14,
      finalY + 8
    );

    doc.save(`invoice-${order.order_number}.pdf`);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(Number(amount || 0));
  };

  if (loading) return <p>Loading...</p>;
  if (!order) return <p>Pesanan tidak ditemukan.</p>;

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between mb-4">
        <h3>Detail Pesanan</h3>

        <button
          className="btn btn-primary"
          onClick={printInvoice}
        >
          Cetak Invoice PDF
        </button>
      </div>

      <div className="card p-4">
        <h5>Informasi Pesanan</h5>

        <p>Nomor: {order.order_number}</p>
        <p>Tanggal: {order.order_date}</p>
        <p>Pelanggan: {order.customer?.name || "-"}</p>
        <p>Status Pesanan: {order.order_status}</p>
        <p>Status Pembayaran: {order.payment_status}</p>

        <hr />

        <h5>Produk</h5>
        <p>{order.product?.name || "-"}</p>
        <p>Harga: {formatCurrency(order.price)}</p>
        <p>Jumlah: {order.quantity}</p>

        <hr />

        <h5>
          Total: {formatCurrency(order.total_amount)}
        </h5>
      </div>

      <Link
        to="/my-orders"
        className="btn btn-secondary mt-3"
      >
        Kembali
      </Link>
    </div>
  );
}

export default OrderDetail;

