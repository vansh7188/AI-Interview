import React, { useEffect, useMemo, useState } from "react";
import { FaCheckCircle, FaCreditCard, FaDownload, FaReceipt, FaSearch, FaTimesCircle } from "react-icons/fa";
import { Card, Badge, Button } from "./PaymentPrimitives";
import { motion, AnimatePresence } from "motion/react";

function formatDate(dateValue) {
  return new Date(dateValue).toLocaleString();
}

function formatStatus(status) {
  const normalized = status?.toLowerCase?.() || "pending";
  if (normalized === "paid") return "Success";
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function Spinner() {
  return <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />;
}

function getStats(transactions) {
  const totalSpent = transactions.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const successCount = transactions.filter((item) => (item.status || "").toLowerCase() === "paid").length;
  const pendingCount = transactions.filter((item) => (item.status || "").toLowerCase() === "pending").length;
  return { totalSpent, successCount, pendingCount };
}

export default function DummyPaymentDashboard({
  open,
  plan,
  transactions,
  loadingHistory,
  isPaying,
  successPayment,
  onClose,
  onPay,
  onGoDashboard,
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("latest");

  useEffect(() => {
    if (!open) {
      setSearch("");
      setStatusFilter("all");
      setSortOrder("latest");
    }
  }, [open]);

  const filteredTransactions = useMemo(() => {
    const searchLower = search.toLowerCase();

    const list = transactions.filter((item) => {
      const idMatch = item._id?.toLowerCase?.().includes(searchLower);
      const statusMatch = (item.status || "").toLowerCase().includes(searchLower);
      const statusFilterPass = statusFilter === "all" || (item.status || "").toLowerCase() === statusFilter;
      return (idMatch || statusMatch) && statusFilterPass;
    });

    const sorted = [...list].sort((a, b) => {
      const aTime = new Date(a.createdAt).getTime();
      const bTime = new Date(b.createdAt).getTime();
      return sortOrder === "latest" ? bTime - aTime : aTime - bTime;
    });

    return sorted;
  }, [transactions, search, statusFilter, sortOrder]);

  const stats = useMemo(() => getStats(transactions), [transactions]);

  if (!open || !plan) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[3px]"
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.98 }}
          transition={{ duration: 0.22 }}
          className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-4 shadow-2xl md:p-6"
        >
          <div className="pointer-events-none absolute -left-16 -top-16 h-40 w-40 rounded-full bg-emerald-200/60 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-12 -right-8 h-36 w-36 rounded-full bg-cyan-200/50 blur-3xl" />
        <div className="mb-4 flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">Payment Dashboard</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">Complete Your Plan Purchase</h2>
            <p className="mt-1 text-sm text-slate-500">Dummy mode for development and testing with realistic transaction tracking.</p>
          </div>
          <button onClick={onClose} className="rounded-xl bg-slate-100 p-2 text-slate-600 transition hover:bg-slate-200 hover:text-slate-800">
            <FaTimesCircle />
          </button>
        </div>

        <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <Card className="bg-gradient-to-br from-white to-emerald-50/70 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Total Spent</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">INR {stats.totalSpent}</p>
          </Card>
          <Card className="bg-gradient-to-br from-white to-emerald-50/70 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Successful Payments</p>
            <p className="mt-1 text-2xl font-bold text-emerald-700">{stats.successCount}</p>
          </Card>
          <Card className="bg-gradient-to-br from-white to-amber-50/70 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Pending</p>
            <p className="mt-1 text-2xl font-bold text-amber-700">{stats.pendingCount}</p>
          </Card>
        </div>

        {successPayment ? (
          <Card className="mb-6 border-emerald-200 bg-gradient-to-br from-emerald-50 to-white text-center">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 16 }}
              className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-600"
            >
              <FaCheckCircle />
            </motion.div>
            <h3 className="text-2xl font-bold text-slate-900">Payment Successful</h3>
            <p className="mt-1 text-slate-600">Your credits were added successfully.</p>
            <div className="mx-auto mt-4 grid max-w-md grid-cols-1 gap-2 text-left md:grid-cols-2">
              <div className="rounded-lg bg-white p-3">
                <p className="text-xs text-slate-500">Transaction ID</p>
                <p className="truncate text-sm font-semibold text-slate-800">{successPayment._id}</p>
              </div>
              <div className="rounded-lg bg-white p-3">
                <p className="text-xs text-slate-500">Amount</p>
                <p className="text-sm font-semibold text-slate-800">INR {successPayment.amount}</p>
              </div>
            </div>
            <Button className="mt-5" onClick={onGoDashboard}>Go to Dashboard</Button>
          </Card>
        ) : null}

        <div className="grid gap-4 lg:grid-cols-5">
          <Card className="lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">Payment Summary</h3>
              <Badge status="success">Active Plan</Badge>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-slate-50 to-white p-3">
                <div className="rounded-lg bg-emerald-100 p-2 text-emerald-600">
                  <FaCreditCard />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Plan</p>
                  <p className="font-semibold text-slate-900">{plan.name}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-slate-50 to-white p-3">
                <div className="rounded-lg bg-emerald-100 p-2 text-emerald-600">
                  <FaReceipt />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Price</p>
                  <p className="font-semibold text-slate-900">{plan.price}</p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2">
                <p className="text-sm text-slate-700">Status</p>
                <Badge status="success">Payment Successful</Badge>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Button onClick={() => onPay(plan)} disabled={isPaying}>{isPaying ? <Spinner /> : "Buy Plan"}</Button>
              <Button variant="secondary" onClick={() => onPay(plan)} disabled={isPaying}>Upgrade</Button>
              <Button variant="danger" className="sm:col-span-2" onClick={() => onPay(plan)} disabled={isPaying}>Retry Payment</Button>
            </div>
          </Card>

          <Card className="lg:col-span-3">
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-lg font-semibold text-slate-900">Transaction History</h3>
              <Button variant="secondary" className="gap-2"><FaDownload /> Download Invoice</Button>
            </div>

            <div className="mb-4 grid grid-cols-1 gap-2 md:grid-cols-3">
              <label className="relative block">
                <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search transaction"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:border-emerald-500"
                />
              </label>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-emerald-500"
              >
                <option value="all">All Status</option>
                <option value="paid">Success</option>
                <option value="failed">Failed</option>
                <option value="pending">Pending</option>
              </select>

              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-emerald-500"
              >
                <option value="latest">Latest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>

            {loadingHistory ? (
              <div className="space-y-3">
                <div className="h-12 animate-pulse rounded-xl bg-gradient-to-r from-slate-100 via-slate-50 to-slate-100" />
                <div className="h-12 animate-pulse rounded-xl bg-gradient-to-r from-slate-100 via-slate-50 to-slate-100" />
                <div className="h-12 animate-pulse rounded-xl bg-gradient-to-r from-slate-100 via-slate-50 to-slate-100" />
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                <p className="font-medium text-slate-700">No transactions yet</p>
                <p className="mt-1 text-sm text-slate-500">Complete a dummy payment and your history will appear here.</p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="hidden grid-cols-4 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500 md:grid">
                  <p>Transaction</p>
                  <p>Amount</p>
                  <p>Date and Time</p>
                  <p className="text-right">Status</p>
                </div>
                {filteredTransactions.map((item) => (
                  <div
                    key={item._id}
                    className="grid gap-2 rounded-xl border border-slate-200 bg-white p-3 transition duration-200 hover:scale-[1.01] hover:border-slate-300 hover:shadow-md md:grid-cols-4"
                  >
                    <div>
                      <p className="text-xs text-slate-500">Transaction ID</p>
                      <p className="truncate text-sm font-medium text-slate-800">{item._id}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Amount</p>
                      <p className="text-sm font-medium text-slate-800">INR {item.amount}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Date and Time</p>
                      <p className="text-sm font-medium text-slate-800">{formatDate(item.createdAt)}</p>
                    </div>
                    <div className="md:text-right">
                      <p className="text-xs text-slate-500">Status</p>
                      <Badge status={item.status}>{formatStatus(item.status)}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
