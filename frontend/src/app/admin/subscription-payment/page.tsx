
"use client";

import { useEffect, useState } from "react";

type Payment = {
    id: number;
    vendorId: number;
    subscriptionPlan: string;
    amount: number;
    paymentReference: string;
    bankTransactionReference: string;
    screenshotFilename: string;
    status: string;
    adminNote: string;
    createdAt: string;
    submittedAt: string | null;
    reviewedAt: string | null;
    vendor: {
        id: number;
        businessName: string;
        ownerName: string;
        email: string;
        phoneNumber: string;
    };
};

export default function AdminSubscriptionPaymentsPage() {
    const [payments, setPayments] = useState<Payment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [processingId, setProcessingId] = useState<number | null>(null);
    const [adminNotes, setAdminNotes] = useState<Record<number, string>>({});
    const [screenshotUrl, setScreenshotUrl] = useState("");
    const [screenshotLoading, setScreenshotLoading] = useState(false);

    async function loadPayments() {
        const token = localStorage.getItem("everafterAdminToken");

        if (!token) {
            localStorage.removeItem("everafterAdminToken");
            window.location.href = "/admin/login";
            return;
        }

        try {
            const response = await fetch(
                "http://localhost:5000/api/admin/subscription-payments",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem("everafterAdminToken");
                window.location.href = "/admin/login";
                return;
            }

            if (!response.ok) {
                setError(data.message || "Unable to load payments.");
                return;
            }

            setPayments(data.payments || []);
        } catch (err) {
            console.error("Unable to load payments:", err);
            setError("Unable to connect to the server.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadPayments();
    }, []);

    async function openScreenshot(paymentId: number) {
        const token = localStorage.getItem("everafterAdminToken");

        if (!token) {
            localStorage.removeItem("everafterAdminToken");
            window.location.href = "/admin/login";
            return;
        }

        setScreenshotLoading(true);
        setError("");

        try {
            const response = await fetch(
                `http://localhost:5000/api/admin/subscription-payments/${paymentId}/screenshot`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (!response.ok) {
                const data = await response.json();
                setError(data.message || "Unable to open screenshot.");
                return;
            }

            const imageBlob = await response.blob();
            const imageUrl = URL.createObjectURL(imageBlob);

            setScreenshotUrl((previousUrl) => {
                if (previousUrl) URL.revokeObjectURL(previousUrl);
                return imageUrl;
            });
        } catch (err) {
            console.error("Unable to open screenshot:", err);
            setError("Unable to load payment screenshot.");
        } finally {
            setScreenshotLoading(false);
        }
    }

    function closeScreenshot() {
        if (screenshotUrl) {
            URL.revokeObjectURL(screenshotUrl);
        }
        setScreenshotUrl("");
    }

    async function reviewPayment(
        paymentId: number,
        status: "APPROVED" | "REJECTED"
    ) {
        const token = localStorage.getItem("everafterAdminToken");
        const note = adminNotes[paymentId] || "";

        if (!token) {
            localStorage.removeItem("everafterAdminToken");
            window.location.href = "/admin/login";
            return;
        }

        if (status === "REJECTED" && !note.trim()) {
            setError("Please enter a reason before rejecting this payment.");
            return;
        }

        const confirmed = window.confirm(
            status === "APPROVED"
                ? "Have you verified the CBE transaction and want to approve this payment?"
                : "Are you sure you want to reject this payment?"
        );

        if (!confirmed) return;

        setError("");
        setMessage("");
        setProcessingId(paymentId);

        try {
            const response = await fetch(
                `http://localhost:5000/api/admin/subscription-payments/${paymentId}/review`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        status,
                        adminNote: note.trim(),
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Unable to review payment.");
                return;
            }

            setMessage(data.message);
            await loadPayments();
        } catch (err) {
            console.error("Payment review failed:", err);
            setError("Unable to connect to the server.");
        } finally {
            setProcessingId(null);
        }
    }

    useEffect(() => {
        return () => {
            if (screenshotUrl) {
                URL.revokeObjectURL(screenshotUrl);
            }
        };
    }, [screenshotUrl]);

    if (loading) {
        return (
            <main className="min-h-screen bg-[#F9F7F0] px-6 py-16">
                <p className="text-center text-gray-600">
                    Loading subscription payments...
                </p>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#F9F7F0] px-6 py-16">
            <div className="mx-auto max-w-6xl">
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#C9A227]">
                    Administration
                </p>

                <h1 className="mt-4 text-3xl font-bold text-[#2B2B2B]">
                    Subscription Payments
                </h1>

                <p className="mt-3 text-gray-600">
                    Verify vendor bank transactions before approving subscriptions.
                </p>

                {error && (
                    <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                        {message}
                    </div>
                )}

                <div className="mt-8 space-y-6">
                    {payments.length === 0 ? (
                        <div className="rounded-2xl border border-[#E8E1CC] bg-white p-8 text-center text-gray-600">
                            No subscription payments found.
                        </div>
                    ) : (
                        payments.map((payment) => (
                            <section
                                key={payment.id}
                                className="rounded-2xl border border-[#E8E1CC] bg-white p-6 shadow-sm"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div>
                                        <h2 className="text-xl font-semibold text-[#2B2B2B]">
                                            {payment.vendor.businessName}
                                        </h2>
                                        <p className="mt-1 text-sm text-gray-600">
                                            Owner: {payment.vendor.ownerName}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            {payment.vendor.email}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            {payment.vendor.phoneNumber}
                                        </p>
                                    </div>

                                    <span className="rounded-full bg-[#FAF9F6] px-4 py-2 text-sm font-semibold text-[#2B2B2B]">
                                        {payment.status}
                                    </span>
                                </div>

                                <div className="mt-5 grid gap-4 border-t border-[#E8E1CC] pt-5 sm:grid-cols-2">
                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Subscription Plan
                                        </p>
                                        <p className="mt-1 font-semibold text-[#2B2B2B]">
                                            {payment.subscriptionPlan}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Amount
                                        </p>
                                        <p className="mt-1 font-semibold text-[#2B2B2B]">
                                            {payment.amount.toLocaleString()} ETB
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500">
                                            EverAfter Payment Reference
                                        </p>
                                        <p className="mt-1 break-all font-semibold text-[#2B2B2B]">
                                            {payment.paymentReference}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Bank Transaction Reference
                                        </p>
                                        <p className="mt-1 break-all font-semibold text-[#2B2B2B]">
                                            {payment.bankTransactionReference || "Not submitted"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Request Date
                                        </p>
                                        <p className="mt-1 text-sm text-[#2B2B2B]">
                                            {new Date(payment.createdAt).toLocaleString()}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Submission Date
                                        </p>
                                        <p className="mt-1 text-sm text-[#2B2B2B]">
                                            {payment.submittedAt
                                                ? new Date(payment.submittedAt).toLocaleString()
                                                : "Not submitted"}
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => openScreenshot(payment.id)}
                                    disabled={!payment.screenshotFilename || screenshotLoading}
                                    className="mt-5 rounded-full border border-[#C9A227] px-5 py-2 text-sm font-medium text-[#2B2B2B] hover:bg-[#FAF9F6] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {screenshotLoading
                                        ? "Loading screenshot..."
                                        : "View Payment Screenshot"}
                                </button>

                                {payment.status === "SUBMITTED" && (
                                    <div className="mt-6 border-t border-[#E8E1CC] pt-5">
                                        <label className="block text-sm font-medium text-[#2B2B2B]">
                                            Admin Note
                                        </label>

                                        <textarea
                                            rows={3}
                                            value={adminNotes[payment.id] || ""}
                                            onChange={(e) =>
                                                setAdminNotes((previous) => ({
                                                    ...previous,
                                                    [payment.id]: e.target.value,
                                                }))
                                            }
                                            placeholder="Enter a reason if rejecting this payment..."
                                            className="mt-2 w-full rounded-xl border border-[#E8E1CC] px-4 py-3 text-sm outline-none focus:border-[#C9A227]"
                                        />

                                        <div className="mt-4 flex flex-wrap gap-3">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    reviewPayment(payment.id, "APPROVED")
                                                }
                                                disabled={processingId === payment.id}
                                                className="rounded-full bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
                                            >
                                                {processingId === payment.id
                                                    ? "Processing..."
                                                    : "Approve Payment"}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    reviewPayment(payment.id, "REJECTED")
                                                }
                                                disabled={processingId === payment.id}
                                                className="rounded-full bg-red-700 px-6 py-3 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"
                                            >
                                                Reject Payment
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {payment.status === "REJECTED" && (
                                    <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                                        Admin note: {payment.adminNote || "No reason provided."}
                                    </p>
                                )}

                                {payment.status === "APPROVED" && (
                                    <p className="mt-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">
                                        This payment has been approved.
                                    </p>
                                )}
                            </section>
                        ))
                    )}
                </div>

                {screenshotUrl && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
                        onClick={closeScreenshot}
                    >
                        <div
                            className="max-h-[90vh] max-w-4xl rounded-2xl bg-white p-4"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="mb-3 flex justify-end">
                                <button
                                    type="button"
                                    onClick={closeScreenshot}
                                    className="rounded-full border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                >
                                    Close
                                </button>
                            </div>

                            <img
                                src={screenshotUrl}
                                alt="Vendor payment screenshot"
                                className="max-h-[75vh] max-w-full rounded-lg object-contain"
                            />
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}
