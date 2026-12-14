
"use client";

import { useEffect, useState } from "react";
import { clearVendor } from "@/lib/vendorStorage";

type Payment = {
    id: number;
    subscriptionPlan: string;
    amount: number;
    paymentReference: string;
    bankTransactionReference: string;
    status: string;
    adminNote: string;
    createdAt: string;
    submittedAt: string | null;
};

type Subscription = {
    subscriptionStatus: string;
    subscriptionPlan: string;
    subscriptionExpiresAt: string | null;
};

const plans = [
    { name: "Monthly", value: "MONTHLY", price: 800, duration: "1 month" },
    { name: "Quarterly", value: "QUARTERLY", price: 2000, duration: "3 months" },
    { name: "Yearly", value: "YEARLY", price: 7000, duration: "12 months" },
];

export default function VendorSubscriptionPage() {
    const [subscription, setSubscription] = useState<Subscription | null>(null);
    const [payment, setPayment] = useState<Payment | null>(null);
    const [selectedPlan, setSelectedPlan] = useState("MONTHLY");
    const [bankTransactionReference, setBankTransactionReference] = useState("");
    const [paymentScreenshot, setPaymentScreenshot] = useState<File | null>(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [currentTime, setCurrentTime] = useState(Date.now());

    const token =
        typeof window !== "undefined"
            ? localStorage.getItem("everafterVendorToken")
            : null;

    async function loadSubscription() {
        if (!token) {
            clearVendor();
            window.location.href = "/vendors/login";
            return;
        }

        try {
            const response = await fetch(
                "http://localhost:5000/api/vendors/subscription",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (response.status === 401 || response.status === 403) {
                clearVendor();
                window.location.href = "/vendors/login";
                return;
            }

            if (!response.ok) {
                setError(data.message || "Unable to load subscription information.");
                return;
            }

            setSubscription(data.subscription);
            setPayment(data.payment);
        } catch (err) {
            console.error("Subscription loading failed:", err);
            setError("Unable to connect to the server.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
    loadSubscription();

    const timer = window.setInterval(() => {
        setCurrentTime(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
    }, []);

    async function createPaymentRequest() {
        setError("");
        setMessage("");
        setProcessing(true);

        try {
            const response = await fetch(
                "http://localhost:5000/api/vendors/subscription/request",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        subscriptionPlan: selectedPlan,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Unable to create payment request.");
                return;
            }

            setPayment(data.payment);
            setMessage(data.message);
        } catch (err) {
            console.error("Payment request failed:", err);
            setError("Unable to connect to the server.");
        } finally {
            setProcessing(false);
        }
    }

    async function submitPaymentProof() {
        if (!payment) return;

        setError("");
        setMessage("");

        if (!bankTransactionReference.trim()) {
            setError("Please enter your bank transaction reference.");
            return;
        }

        if (!paymentScreenshot) {
            setError("Please upload your payment screenshot.");
            return;
        }

        const formData = new FormData();
        formData.append("bankTransactionReference", bankTransactionReference);
        formData.append("paymentScreenshot", paymentScreenshot);

        setProcessing(true);

        try {
            const response = await fetch(
                `http://localhost:5000/api/vendors/subscription/${payment.id}/submit`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    body: formData,
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Unable to submit payment proof.");
                return;
            }

            setPayment(data.payment);
            setPaymentScreenshot(null);
            setBankTransactionReference("");
            setMessage(data.message);
        } catch (err) {
            console.error("Payment submission failed:", err);
            setError("Unable to connect to the server.");
        } finally {
            setProcessing(false);
        }
    }

    if (loading) {
        return (
            <main className="min-h-screen bg-[#F9F7F0] px-6 py-16">
                <p className="text-center text-gray-600">
                    Loading subscription information...
                </p>
            </main>
        );
    }

    const canSubmitPayment =
        payment?.status === "AWAITING_PAYMENT";

    const isSubscriptionActive =
    subscription?.subscriptionStatus === "ACTIVE" &&
    !!subscription.subscriptionExpiresAt &&
    new Date(subscription.subscriptionExpiresAt).getTime() > currentTime;
    
    const canCreateRequest =
      !isSubscriptionActive &&
         (!payment ||
           payment.status === "APPROVED" ||
           payment.status === "REJECTED");

    return (
        <main className="min-h-screen bg-[#F9F7F0] px-6 py-16">
            <div className="mx-auto max-w-4xl">
                <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#C9A227]">
                        Vendor Dashboard
                    </p>
                    <h1 className="mt-4 text-3xl font-bold text-[#2B2B2B]">
                        Subscription & Payments
                    </h1>
                    <p className="mt-3 text-gray-600">
                        Manage your subscription and make your vendor services visible to clients.
                    </p>
                </div>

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

                <section className="mt-8 rounded-2xl border border-[#E8E1CC] bg-white p-6 shadow-sm">
                    <h2 className="text-xl font-semibold text-[#2B2B2B]">
                        Current Subscription
                    </h2>

                    <div className="mt-4 space-y-2 text-sm text-gray-600">
                        <p>
                            Status:{" "}
                            <span className="font-semibold text-[#2B2B2B]">
                                {subscription?.subscriptionStatus || "INACTIVE"}
                            </span>
                        </p>
                        <p>
                            Plan:{" "}
                            <span className="font-semibold text-[#2B2B2B]">
                                {subscription?.subscriptionPlan || "No active plan"}
                            </span>
                        </p>
                        <p>
                            Expiration date:{" "}
                            <span className="font-semibold text-[#2B2B2B]">
                                {subscription?.subscriptionExpiresAt
                                    ? new Date(subscription.subscriptionExpiresAt).toLocaleDateString()
                                    : "Not subscribed"}
                            </span>
                        </p>
                    </div>

                    <p className="mt-4 text-sm text-gray-500">
                        Your profile and services are visible to clients only while your subscription is active and has not expired.
                    </p>
                </section>

                {canCreateRequest && (
                    <section className="mt-8 rounded-2xl border border-[#E8E1CC] bg-white p-6 shadow-sm">
                        <h2 className="text-xl font-semibold text-[#2B2B2B]">
                            Choose Your Subscription Plan
                        </h2>

                        <div className="mt-5 grid gap-4 md:grid-cols-3">
                            {plans.map((plan) => (
                                <button
                                    key={plan.value}
                                    type="button"
                                    onClick={() => setSelectedPlan(plan.value)}
                                    className={`rounded-xl border p-5 text-left transition ${
                                        selectedPlan === plan.value
                                            ? "border-[#C9A227] bg-[#FAF9F6]"
                                            : "border-[#E8E1CC] hover:border-[#C9A227]"
                                    }`}
                                >
                                    <h3 className="font-semibold text-[#2B2B2B]">
                                        {plan.name}
                                    </h3>
                                    <p className="mt-2 text-2xl font-bold text-[#C9A227]">
                                        {plan.price.toLocaleString()} ETB
                                    </p>
                                    <p className="mt-1 text-sm text-gray-500">
                                        {plan.duration}
                                    </p>
                                    <p className="mt-3 text-sm font-medium text-[#2B2B2B]">
                                        {selectedPlan === plan.value
                                            ? "Selected"
                                            : "Select plan"}
                                    </p>
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={createPaymentRequest}
                            disabled={processing}
                            className="mt-6 rounded-full bg-[#C9A227] px-7 py-3 text-sm font-semibold text-white hover:bg-[#AE8B1E] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? "Please wait..." : "Continue to Payment"}
                        </button>
                    </section>
                )}

                {payment && (
                    <section className="mt-8 rounded-2xl border border-[#E8E1CC] bg-white p-6 shadow-sm">
                        <h2 className="text-xl font-semibold text-[#2B2B2B]">
                            Payment Details
                        </h2>

                        <div className="mt-4 space-y-3 text-sm text-gray-600">
                            <p>
                                Plan:{" "}
                                <strong className="text-[#2B2B2B]">
                                    {payment.subscriptionPlan}
                                </strong>
                            </p>
                            <p>
                                Amount:{" "}
                                <strong className="text-[#2B2B2B]">
                                    {payment.amount.toLocaleString()} ETB
                                </strong>
                            </p>
                            <p>
                                EverAfter Payment Reference:
                            </p>
                            <div className="flex flex-wrap items-center gap-3">
                                <code className="rounded-lg bg-[#FAF9F6] px-4 py-3 font-semibold text-[#2B2B2B]">
                                    {payment.paymentReference}
                                </code>
                                <button
                                    type="button"
                                    onClick={() =>
                                        navigator.clipboard.writeText(payment.paymentReference)
                                    }
                                    className="rounded-full border border-[#C9A227] px-4 py-2 text-sm font-medium text-[#2B2B2B] hover:bg-[#FAF9F6]"
                                >
                                    Copy Reference
                                </button>
                            </div>
                        </div>

                        {canSubmitPayment && (
                            <>
                                <div className="mt-6 rounded-xl border border-yellow-300 bg-yellow-50 p-5">
                                  <div className="mb-3 flex items-center gap-2">
                                    <span className="rounded bg-yellow-200 px-2 py-1 text-xs font-bold text-yellow-900">
                                        TEST MODE
                                    </span>
                                    <h3 className="font-semibold text-[#2B2B2B]">
                                        CBE Payment Instructions
                                    </h3>
                                  </div>

                                  <p className="text-sm font-semibold text-red-700">
                                      DO NOT TRANSFER REAL MONEY. These are fictional testing details.
                                  </p>

                                  <div className="mt-4 space-y-3 text-sm text-gray-700">
                                    <p>
                                      Bank: <strong>Commercial Bank of Ethiopia (CBE)</strong>
                                    </p>
                                    <p>
                                       Account Name: <strong>EverAfter Test Account</strong>
                                    </p>
                                    <p>
                                       Account Number: <strong>1000000000000</strong>
                                    </p>
                                    <p>
                                       Amount: <strong>{payment.amount.toLocaleString()} ETB</strong>
                                    </p>
                                    <p>
                                       Payment Reference: <strong>{payment.paymentReference}</strong>
                                    </p>
                                   </div>

                                   <p className="mt-4 text-xs text-gray-600">
                                      This fictional account is for testing the EverAfter payment workflow only.
                                   </p>
                                </div>

                                <div className="mt-6">
                                    <label className="block text-sm font-medium text-[#2B2B2B]">
                                        Bank Transaction Reference
                                    </label>
                                    <input
                                        type="text"
                                        value={bankTransactionReference}
                                        onChange={(e) =>
                                            setBankTransactionReference(e.target.value)
                                        }
                                        placeholder="Enter your CBE transaction reference"
                                        className="mt-2 w-full rounded-xl border border-[#E8E1CC] px-4 py-3 text-sm outline-none focus:border-[#C9A227] text-[#2B2B2B]"
                                    />
                                </div>

                                <div className="mt-5">
                                    <label className="block text-sm font-medium text-[#2B2B2B]">
                                        Payment Screenshot (JPG or PNG)
                                    </label>
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png"
                                        onChange={(e) =>
                                            setPaymentScreenshot(e.target.files?.[0] || null)
                                        }
                                        className="mt-2 block w-full text-sm text-gray-600"
                                    />
                                    <p className="mt-2 text-xs text-gray-500">
                                        Maximum file size: 5 MB.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={submitPaymentProof}
                                    disabled={processing}
                                    className="mt-6 rounded-full bg-[#C9A227] px-7 py-3 text-sm font-semibold text-white hover:bg-[#AE8B1E] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {processing ? "Submitting..." : "Submit Payment Proof"}
                                </button>
                            </>
                        )}

                        {payment.status === "SUBMITTED" && (
                            <div className="mt-6 rounded-xl bg-yellow-50 p-4 text-sm text-yellow-800">
                                Your payment proof has been submitted. Please wait while the administrator verifies your CBE transaction.
                            </div>
                        )}

                        {payment.status === "APPROVED" && (
                            <div className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-green-800">
                                Your payment has been approved and your subscription has been activated.
                            </div>
                        )}

                        {payment.status === "REJECTED" && (
                            <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-800">
                                <p className="font-semibold">
                                    Your payment was rejected.
                                </p>
                                <p className="mt-2">
                                    Admin note: {payment.adminNote || "No reason provided."}
                                </p>
                            </div>
                        )}
                    </section>
                )}
            </div>
        </main>
    );
}
