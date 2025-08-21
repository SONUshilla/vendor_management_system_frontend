import React, { useState, useEffect } from "react";
import dayjs from "dayjs";
export const TransactionModal = ({
  isOpen,
  onClose,
  onSubmit,
  submitting,
  transaction = null,
  pendingAmount = 0,
}) => {
  const [amount, setAmount] = useState(transaction?.amount || "");
  const [transactionDate, setTransactionDate] = useState(
    transaction?.date || ""
  );
  const [note, setNote] = useState(transaction?.note || "");
  const [error, setError] = useState(null);
  const today = new Date().toISOString().split("T")[0]; // gives "YYYY-MM-DD"
  const formattedPending = pendingAmount.toFixed(2);

  useEffect(() => {
    if (transaction) {
      console.log(transaction.transaction_date)
      setAmount(transaction.amount);
      setTransactionDate(dayjs(transaction.transaction_date).format("YYYY-MM-DD"));
      setNote(transaction.note || "");
    } else {
      setAmount("");
      setTransactionDate(today);
      setNote("");
    }
    setError(null);
  }, [transaction]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ amount, transactionDate, note });
    if (!transaction) {
        setAmount("");
        setTransactionDate("");
        setNote("");
        setError(null);
      }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-xl shadow-2xl w-full max-w-md p-6 border border-gray-700 relative">
        <button
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors duration-200"
          onClick={onClose}
        >
          ✖
        </button>
        <h3 className="text-lg font-semibold text-white mb-4">
          {transaction ? "Edit Transaction" : "Add Payment"}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Amount</label>
            <input
              type="number"
              step="0.01"
              min="0"
              max={transaction ? undefined : pendingAmount}
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (!transaction) {
                  const val = parseFloat(e.target.value);
                  if (!Number.isNaN(val) && val > pendingAmount) {
                    setError(
                      `Amount cannot exceed pending amount (₹${formattedPending}).`
                    );
                  } else {
                    setError(null);
                  }
                }
              }}
              className="w-full px-3 py-2 rounded-md bg-gray-900 border border-gray-700 text-white focus:outline-none"
              placeholder="0.00"
              required
            />
            {!transaction && (
              <p className="text-xs text-gray-400 mt-1">
                Pending:{" "}
                <span className="font-medium text-white">₹{formattedPending}</span>
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">Date</label>
            <input
              type="date"
              value={transactionDate}
              onChange={(e) => setTransactionDate(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-gray-900 border border-gray-700 text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1">
              Note {transaction ? "" : "(optional)"}
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 rounded-md bg-gray-900 border border-gray-700 text-white focus:outline-none"
              placeholder={transaction ? "Transaction note..." : "Payment note..."}
            />
          </div>

          {error && <p className="text-rose-400 text-sm">{error}</p>}

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 border border-gray-600 rounded-md text-gray-300 hover:bg-gray-700 focus:outline-none transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || Boolean(error)}
              className="px-4 py-2 bg-emerald-600 text-white rounded-md disabled:opacity-60 hover:bg-emerald-700 transition-colors duration-200"
            >
              {submitting
                ? transaction
                  ? "Updating..."
                  : "Adding..."
                : transaction
                ? "Update Transaction"
                : "Add Payment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
