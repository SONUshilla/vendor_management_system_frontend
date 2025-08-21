// components/VendorDetails.jsx
"use client";
import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import VendorForm from "./VendorForm";
import { TransactionModal } from "../app/utils/TransactionAdd.jsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import dayjs from "dayjs";
import { da } from "date-fns/locale";
const VendorDetails = ({ vendor, onDelete }) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showVendorForm, setShowVendorForm] = useState(false);
  const [open, setOpen] = useState(false);

  // Add payment modal state
  const [showAddPaymentModal, setShowAddPaymentModal] = useState(false);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [transactionDate, setTransactionDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Delete state
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const router = useRouter();
  const [transactionToEdit, setTransactionToEdit] = useState(null);
  const [transactionToDelete, setTransactionToDelete] = useState(null);



  function TransactionDate(date) {
    // if date is passed, use it; otherwise default to today's date
    const displayDate = date || new Date();
    return (
      <span>{dayjs(displayDate).format("DD/MM/YYYY")}</span>
    );
  }


  const handleEdit = (transaction) => {
    setTransactionToEdit(transaction);
  };

  const handleTransactionDelete = (transaction) => {
    setTransactionToDelete(transaction);
  };

  const confirmTransactionDelete = async () => {
    if (!transactionToDelete) return;
  
    try {
      await axios.delete(
        `http://localhost:5000/api/vendors/${vendor.vendor_id}/transactions/${transactionToDelete}`
      );
      // Refresh the page to get updated data
      router.refresh();
      setTransactionToDelete(null);
    } catch (err) {
      console.error("Delete transaction error:", err);
      setError("Failed to delete transaction");
    }
  };
  

  const handleTransactionUpdate = async ({ amount, transactionDate, note }) => {
    if (!transactionToEdit) return;

    setSubmitting(true);
    try {
      await axios.put(`http://localhost:5000/api/vendors/transactions/${transactionToEdit.transaction_id}`, {
        amount: parseFloat(amount),
        note,
        transaction_date: transactionDate
      });
      
      // Refresh and close modal
      router.refresh();
      setTransactionToEdit(null);
      setSubmitting(false);
    } catch (err) {
      console.error("Update transaction error:", err);
      setError("Failed to update transaction");
      setSubmitting(false);
    }
  };

  // Status badge color
  const getStatusColor = (status) => {
    switch (status) {
      case "Paid":
        return "bg-emerald-500/10 text-emerald-700 border border-emerald-500/20";
      case "Pending":
        return "bg-rose-500/10 text-rose-700 border border-rose-500/20";
      case "Partial":
        return "bg-amber-500/10 text-amber-700 border border-amber-500/20";
      default:
        return "bg-gray-500/10 text-gray-700 border border-gray-500/20";
    }
  };

  // derive numeric pending amount (safe parsing)
  const pendingAmount = useMemo(() => {
    const p = parseFloat(vendor?.pending_amount);
    if (!Number.isFinite(p)) {
      const t = parseFloat(vendor?.total_amount);
      return Number.isFinite(t) ? t : 0;
    }
    return p;
  }, [vendor?.pending_amount, vendor?.total_amount]);

  const onBack = () => {
    router.push("/");
  };

  const onEdit = () => {
    setShowVendorForm(true);
  };

  const handleDelete = () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    setDeleteError(null);
    setDeleteLoading(true);

    // robust vendor id detection
    const vendorId = vendor?.id ?? vendor?.vendor_id ?? vendor?.vendorId;
    if (!vendorId) {
      setDeleteError("Vendor ID not found.");
      setDeleteLoading(false);
      return;
    }

    try {
      const baseUrl = "http://localhost:5000/api/vendors"; // adjust if needed
      await axios.delete(`${baseUrl}/${vendorId}`);

      // success — close modal and navigate back to vendor list (or refresh)
      setShowDeleteConfirm(false);
      setDeleteLoading(false);
      router.push("/"); // go back to vendor list
    } catch (err) {
      console.error("Delete vendor error:", err);
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Failed to delete vendor";
      setDeleteError(msg);
      setDeleteLoading(false);
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
  };

  // helper to pick vendor id field robustly
  const vendorId = vendor?.id ?? vendor?.vendor_id ?? vendor?.vendorId;

  // open the add payment modal
  const openAddPayment = () => {
    setAmount("");
    setNote("");
    setTransactionDate("");
    setError(null);
    setShowAddPaymentModal(true);
  };

  const submitTransaction = async ({ amount, transactionDate, note }) => {
    setError(null);
  
    const amt = parseFloat(amount);
    if (Number.isNaN(amt) || amt <= 0) {
      setError("Please enter a valid positive amount.");
      return;
    }
  
    if (amt > pendingAmount + 1e-9) {
      setError(`Amount cannot exceed pending amount ($${pendingAmount.toFixed(2)}).`);
      return;
    }
  
    if (!vendorId) {
      setError("Vendor ID not found.");
      return;
    }
  
    setSubmitting(true);
  
    try {
      const baseUrl = "http://localhost:5000/api/vendors";
  
      const payload = {
        amount: amt,
        note: note || null,
        transaction_date: transactionDate || null,
      };
  
      await axios.post(`${baseUrl}/${vendorId}/transactions`, payload);
  
      setShowAddPaymentModal(false);
      setSubmitting(false);
      router.refresh();
    } catch (err) {
      console.error("Add transaction error:", err);
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        "Failed to add transaction. Try again.";
      setError(msg);
      setSubmitting(false);
    }
  };

  // Download as CSV function
  const downloadCSV = () => {
    // Create CSV content
    const headers = "Date,Amount,Note\n";
    const rows = vendor.transactions.map(transaction => 
      `"${transaction.transaction_date}",${transaction.amount},"${transaction.note || ''}"`
    ).join("\n");
    
    const csvContent = headers + rows;
    
    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${vendor.vendor_name}_transactions.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Download as PDF function
  const downloadPDF = () => {
    const doc = new jsPDF();
  console.log(vendor)
    // Add vendor details
    doc.setFontSize(16);
    doc.text(`${vendor?.vendor_name?.toUpperCase()} - Transaction History`, 14, 15);
  
    doc.setFontSize(10);
    doc.text(`Contact: ${vendor.vendor_contact_number}`, 14, 25);
    doc.text(`Address: ${vendor.vendor_address}`, 14, 30);
    doc.text(`Status: ${vendor.status}`, 14, 35);
  
    // Add amount summary
    doc.setFontSize(12);
    doc.text(`Total Amount: $${parseFloat(vendor.total_amount).toFixed(2)}`, 14, 45);
    doc.text(`Paid Amount: $${parseFloat(vendor.total_amount - vendor.pending_amount).toFixed(2)}`, 14, 50);
    doc.text(`Pending Amount: $${parseFloat(vendor.pending_amount).toFixed(2)}`, 14, 55);
  
    // Prepare table data
    const tableColumn = ["Date", "Amount", "Note"];
    const tableRows = vendor.transactions.map((transaction) => [
      dayjs(transaction.transaction_date).format("DD/MM/YYYY"),
      `$${parseFloat(transaction.amount).toFixed(2)}`,
      transaction.note || "",
    ]);
  
    // ✅ Correct way to use autoTable in ESM
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 65,
      theme: "grid",
      styles: { fontSize: 9 },
      headStyles: { fillColor: [66, 66, 66] },
    });
  
    // Save the PDF
    doc.save(`${vendor.vendor_name}_transactions.pdf`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-950 ">
       <title>Vendor Details</title>
      <div className="mx-auto">
        {/* Vendor Details Card */}
        <div className="bg-gray-800 shadow-2xl overflow-hidden border border-gray-700">
          {/* Header with Back Button */}
          <div className="px-6 py-5 border-b border-gray-700 flex items-center">
            <button
              onClick={onBack}
              className="flex items-center text-cyan-400 hover:text-cyan-300 font-medium transition-all duration-200 hover:scale-105"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 mr-2"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 110 2H7.414l2.293 2.293a1 1 0 010 1.414z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="hidden md:block">Back to Vendor List</span>
            </button>
            <div className="ml-auto flex space-x-3">
              <button
                onClick={onEdit}
                className="bg-cyan-900/30 text-cyan-400 hover:bg-cyan-800/40 px-4 py-2 rounded-lg font-medium flex items-center transition-all duration-200 hover:scale-105 border border-cyan-700/30"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
                <span className="hidden md:block">Edit Vendor</span>
              </button>
              <button
                onClick={handleDelete}
                className="bg-rose-900/30 text-rose-400 hover:bg-rose-800/40 px-4 py-2 rounded-lg font-medium flex items-center transition-all duration-200 hover:scale-105 border border-rose-700/30"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
                <span className="hidden md:block">Delete Vendor</span>
              </button>
              <button
                onClick={openAddPayment}
                className="inline-flex items-center px-4 py-2 border border-emerald-700/30 shadow-sm text-sm font-medium rounded-md text-emerald-400 bg-emerald-900/30 hover:bg-emerald-800/40 transition-all duration-200 hover:scale-105"
              >
                <svg
                  className="-ml-1 mr-2 h-5 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="hidden md:block"> Add Payment</span>
              </button>
            </div>
          </div>

          {/* Vendor Info Section */}
          <div className="px-6 py-5">
            <div className="flex flex-col md:flex-row">
              {/* Vendor Details */}
              <div className="flex-1">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      {vendor.vendor_name.toUpperCase()}
                    </h2>
                    <p className="text-gray-400 mt-1">
                      Vendor since{" "}
                      {new Date(vendor.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${getStatusColor(
                      vendor.status
                    )}`}
                  >
                    {vendor.status}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <p className="text-sm font-medium text-gray-400">
                      Contact Number
                    </p>
                    <p className="text-white">{vendor.vendor_contact_number}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-400">
                      Vendor Bill
                    </p>

                    <button
                      onClick={() => setOpen(true)}
                      className="text-cyan-400 hover:text-cyan-300 flex items-center transition-all duration-200 hover:scale-105"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5 mr-1"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                      View invoice document
                    </button>

                    {/* Modal */}
                    {open && (
                      <div className="fixed inset-0 backdrop-blur-sm bg-black/70 flex items-center justify-center z-50 p-4">
                        <div className="bg-gray-800 rounded-xl shadow-2xl w-full md:w-4/5 lg:w-3/4 xl:w-2/3 p-6 relative border border-gray-700">
                          {/* Close button */}
                          <button
                            className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors duration-200 z-10 bg-gray-900 rounded-full p-1"
                            onClick={() => setOpen(false)}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-6 w-6"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                              />
                            </svg>
                          </button>

                          <h2 className="text-lg font-semibold mb-4 text-white flex items-center">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-5 w-5 mr-2"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                              />
                            </svg>
                            Invoice Document
                          </h2>

                          {/* Show PDF or Image */}
                          {vendor.vendor_bill?.endsWith(".pdf") ? (
                            <div className="w-full h-[70vh] rounded-lg bg-gray-900 overflow-hidden">
                              <iframe
                                src={vendor.vendor_bill}
                                className="w-full h-full rounded"
                                title="Vendor Bill PDF"
                                frameBorder="0"
                              />
                              <div className="flex justify-center mt-4">
                                <a
                                  href={`http://localhost:5000/api/vendors/uploads/${vendor.vendor_bill}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-cyan-400 hover:text-cyan-300 flex items-center text-sm"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-4 w-4 mr-1"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                    />
                                  </svg>
                                  Download PDF
                                </a>
                              </div>
                            </div>
                          ) : (
                            <img
                              src={vendor.vendor_bill}
                              alt="Vendor Bill"
                              className="max-w-full max-h-[70vh] mx-auto rounded-lg border border-gray-700"
                            />
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-400">Address</p>
                    <p className="text-white">{vendor.vendor_address}</p>
                  </div>
               
                </div>

                {/* Amount Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 p-4 rounded-lg border border-blue-700/30 transition-all duration-200 hover:scale-[1.02]">
                    <p className="text-sm font-medium text-blue-400 flex items-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 mr-1"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      Total Amount
                    </p>
                    <p className="text-xl font-bold text-white">
                      ${parseFloat(vendor.total_amount).toFixed(2)}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-emerald-900/40 to-emerald-800/20 p-4 rounded-lg border border-emerald-700/30 transition-all duration-200 hover:scale-[1.02]">
                    <p className="text-sm font-medium text-emerald-400 flex items-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 mr-1"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      Paid Amount
                    </p>
                    <p className="text-xl font-bold text-white">
                      $
                      {parseFloat(
                        vendor.total_amount - vendor.pending_amount
                      ).toFixed(2)}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-amber-900/40 to-amber-800/20 p-4 rounded-lg border border-amber-700/30 transition-all duration-200 hover:scale-[1.02]">
                    <p className="text-sm font-medium text-amber-400 flex items-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 mr-1"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      Pending Amount
                    </p>
                    <p className="text-xl font-bold text-white">
                      ${parseFloat(vendor.pending_amount).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Payment History Section */}
          <div className="border-t border-gray-700 px-6 py-5">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
              <h3 className="text-lg font-semibold text-white flex items-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
                Payment History
              </h3>
              <div className="flex space-x-2">
                <button
                  onClick={downloadCSV}
                  className="inline-flex items-center px-3 py-2 border border-purple-700/30 shadow-sm text-sm font-medium rounded-md text-purple-400 bg-purple-900/30 hover:bg-purple-800/40 transition-all duration-200 hover:scale-105"
                >
                  <svg
                    className="-ml-1 mr-2 h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  Download CSV
                </button>
                <button
                  onClick={downloadPDF}
                  className="inline-flex items-center px-3 py-2 border border-red-700/30 shadow-sm text-sm font-medium rounded-md text-red-400 bg-red-900/30 hover:bg-red-800/40 transition-all duration-200 hover:scale-105"
                >
                  <svg
                    className="-ml-1 mr-2 h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  Download PDF
                </button>
              </div>
            </div>

            <p className="text-sm text-gray-400 mb-4">
              {vendor.transactions?.length || 0} transactions
            </p>

            {vendor.transactions?.length > 0 ? (
              <div className="overflow-x-auto rounded-lg border border-gray-700">
                <table className="min-w-full divide-y divide-gray-700">
                  <thead className="bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                        Note
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-gray-800 divide-y divide-gray-700">
                    {vendor.transactions.map((transaction) => (
                      <tr
                        key={transaction.transaction_id}
                        className="transition-colors duration-200 hover:bg-gray-750"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                          {
                            TransactionDate(transaction.transaction_date)

                          }
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-emerald-400">
                          ${parseFloat(transaction.amount).toFixed(2)}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-300">
                          {transaction.note}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 flex">
                          {/* Edit Button */}
                          <button
                            onClick={() => handleEdit(transaction)}
                            className="text-cyan-400 hover:text-cyan-300 mr-3 transition-colors duration-200"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-5 w-5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                              />
                            </svg>
                          </button>

                          {/* Delete Button */}
                          <button
                            onClick={() =>
                              handleTransactionDelete(
                                transaction.transaction_id
                              )
                            }
                            className="text-rose-400 hover:text-rose-300 transition-colors duration-200"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-5 w-5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 border border-dashed border-gray-600 rounded-lg">
                <svg
                  className="mx-auto h-12 w-12 text-gray-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-300">
                  No transactions found
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Add a payment to get started
                </p>
                <div className="mt-6">
                  <button
                    onClick={openAddPayment}
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-cyan-600 hover:bg-cyan-700 focus:outline-none transition-colors duration-200"
                  >
                    <svg
                      className="-ml-1 mr-2 h-5 w-5"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Add Payment
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <TransactionModal
        isOpen={showAddPaymentModal || Boolean(transactionToEdit)}
        onClose={() => {
          setShowAddPaymentModal(false);
          setTransactionToEdit(null);
        }}
        onSubmit={
          transactionToEdit ? handleTransactionUpdate : submitTransaction
        }
        submitting={submitting}
        transaction={transactionToEdit}
        pendingAmount={pendingAmount}
      />
      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-xl max-w-md w-full p-6 border border-gray-700">
            <h3 className="text-lg font-medium text-white mb-4">
              Confirm Deletion
            </h3>
            <p className="text-gray-400 mb-6">
              Are you sure you want to delete {vendor.vendor_name}? This action
              cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={cancelDelete}
                className="px-4 py-2 border border-gray-600 rounded-md text-gray-300 hover:bg-gray-700 focus:outline-none transition-colors duration-200"
                disabled={deleteLoading}
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-rose-600 text-white rounded-md hover:bg-rose-700 focus:outline-none transition-colors duration-200"
                disabled={deleteLoading}
              >
                {deleteLoading ? "Deleting..." : "Delete Vendor"}
              </button>
            </div>
            {deleteError && (
              <p className="mt-3 text-sm text-rose-400">{deleteError}</p>
            )}
          </div>
        </div>
      )}

      {/* Edit Vendor Form Modal */}
      {showVendorForm && (
        <div className="fixed inset-0 backdrop-blur-sm bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 p-6 rounded-xl shadow-2xl w-full max-w-4xl border border-gray-700">
            <button
              onClick={() => setShowVendorForm(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white text-xl transition-colors duration-200"
            >
              ✖
            </button>
            <VendorForm
              vendor={vendor}
              onClose={() => setShowVendorForm(false)}
              onVendorAdded={() => {
                // refresh to pick up edited vendor
                router.refresh();
              }}
            />
          </div>
        </div>
      )}
      {transactionToDelete && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-xl max-w-md w-full p-6 border border-gray-700">
            <h3 className="text-lg font-medium text-white mb-4">
              Confirm Transaction Deletion
            </h3>
            <p className="text-gray-400 mb-6">
              Are you sure you want to delete this transaction of $
              {parseFloat(transactionToDelete.amount).toFixed(2)}? This action
              cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setTransactionToDelete(null)}
                className="px-4 py-2 border border-gray-600 rounded-md text-gray-300 hover:bg-gray-700 focus:outline-none transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={confirmTransactionDelete}
                className="px-4 py-2 bg-rose-600 text-white rounded-md hover:bg-rose-700 focus:outline-none transition-colors duration-200"
              >
                Delete Transaction
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorDetails;