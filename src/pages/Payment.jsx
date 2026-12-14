import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "https://movix-backend.duckdns.org";

function Payment() {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchPaymentHistory();
    }, []);

    const fetchPaymentHistory = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(
                `${API_URL}/user/payment-history`,
                { withCredentials: true }
            );

            if (response.data.status === "success") {
                setPayments(response.data.payments || []);
            } else {
                setError(
                    response.data.message || "Unable to load payment history."
                );
            }
        } catch (err) {
            console.error("Payment history error:", err);

            if (err.response?.status === 401) {
                setError("Please login to view your payment history.");
            } else {
                setError(
                    err.response?.data?.message ||
                    "Unable to load payment history."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    // Use only images served by the Flask application.
    // No TMDB image URLs are generated here.
    const getPosterUrl = (poster) => {
        if (!poster) return "/placeholder-movie.png";

        const value = String(poster).trim();

        if (value.startsWith("http://") || value.startsWith("https://")) {
            // Do not load external/TMDB image URLs.
            return "/placeholder-movie.png";
        }

        if (value.startsWith("/")) {
            return `${API_URL}${value}`;
        }

        if (value.startsWith("static/") || value.startsWith("uploads/")) {
            return `${API_URL}/${value}`;
        }

        return `${API_URL}/static/uploads/${value}`;
    };

    const formatDate = (date) => {
        if (!date) return "Not available";

        const parsedDate = new Date(date);
        if (Number.isNaN(parsedDate.getTime())) return String(date);

        return parsedDate.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const formatShowDate = (date) => {
        if (!date) return "Not available";

        const value = String(date).slice(0, 10);
        const parsedDate = new Date(`${value}T00:00:00`);

        if (Number.isNaN(parsedDate.getTime())) return value;

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    };

    const formatTime = (time) => {
        if (!time) return "Not available";

        // MySQL TIME may arrive as "10:30:00" or "10:30:00".
        const value = String(time);
        const match = value.match(/^(\d{1,2}):(\d{2})/);

        if (!match) return value;

        const hours = Number(match[1]);
        const minutes = Number(match[2]);

        return new Date(
            2000, 0, 1, hours, minutes
        ).toLocaleTimeString("en-IN", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true
        });
    };

    const getStatusClass = (status) => {
        switch (String(status || "").toLowerCase()) {
            case "captured":
                return "bg-success";
            case "refunded":
                return "bg-info text-dark";
            case "failed":
                return "bg-danger";
            case "authorized":
                return "bg-warning text-dark";
            default:
                return "bg-secondary";
        }
    };

    const successfulPayments = payments.filter(
        (payment) =>
            String(payment.payment_status || "").toLowerCase() === "captured"
    );

    const totalAmountPaid = successfulPayments.reduce(
        (total, payment) => total + Number(payment.payment_amount || 0),
        0
    );

    if (loading) {
        return (
            <div className="container py-5 text-center text-white">
                <div className="spinner-border text-danger" />
                <p className="mt-3">Loading payment history...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container py-5 text-center">
                <h4 className="text-white">{error}</h4>
                <button
                    type="button"
                    className="btn movix-btn mt-3"
                    onClick={fetchPaymentHistory}
                    disabled={loading}
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <section className="container py-5">
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                <div>
                    <p className="movix-tagline">
                        YOUR TRANSACTION RECORDS
                    </p>

                    <h2 className="text-white fw-bold">
                        Payment History
                    </h2>

                    <p className="text-secondary mb-0">
                        View your movie booking payments and transaction details.
                    </p>
                </div>

                <button
                    type="button"
                    className="btn btn-outline-light"
                    onClick={fetchPaymentHistory}
                    disabled={loading}
                >
                    {loading ? "Refreshing..." : "↻ Refresh"}
                </button>
            </div>

            {/* Payment summary */}
            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div className="payment-card">
                        <small className="text-secondary">
                            Total Transactions
                        </small>
                        <h3 className="text-white mt-2 mb-0">
                            {payments.length}
                        </h3>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="payment-card">
                        <small className="text-secondary">
                            Successful Payments
                        </small>
                        <h3 className="text-success mt-2 mb-0">
                            {successfulPayments.length}
                        </h3>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="payment-card">
                        <small className="text-secondary">
                            Total Amount Paid
                        </small>
                        <h3 className="movie-rating mt-2 mb-0">
                            ₹{totalAmountPaid.toFixed(2)}
                        </h3>
                    </div>
                </div>
            </div>

            {/* Payment history */}
            {payments.length === 0 ? (
                <div className="payment-card text-center py-5">
                    <h4 className="text-white">No Payment History</h4>
                    <p className="text-secondary mb-0">
                        Your completed movie payments will appear here.
                    </p>
                </div>
            ) : (
                <div className="row g-4">
                    {payments.map((payment, index) => (
                        <div
                            className="col-12"
                            key={
                                payment.razorpay_payment_id ||
                                payment.booking_id ||
                                index
                            }
                        >
                            <div className="payment-card">
                                <div className="row g-4">
                                    {/* Movie poster */}
                                    <div className="col-md-3 col-lg-2">
                                        <img
                                            src={getPosterUrl(payment.poster)}
                                            alt={payment.movie_title || "Movie poster"}
                                            className="payment-poster payment-history-poster"
                                            onError={(event) => {
                                                event.currentTarget.onerror = null;
                                                event.currentTarget.src =
                                                    "/placeholder-movie.png";
                                            }}
                                        />
                                    </div>

                                    <div className="col-md-9 col-lg-10">
                                        <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                                            <div>
                                                <h4 className="text-white fw-bold mb-2">
                                                    {payment.movie_title || "Movie"}
                                                </h4>

                                                <p className="text-secondary mb-1">
                                                    {payment.theatre_name || "Theatre not available"}
                                                </p>

                                                <p className="text-secondary mb-0">
                                                    Screen: {payment.screen_name || "Not available"}
                                                </p>
                                            </div>

                                            <span
                                                className={`badge ${getStatusClass(
                                                    payment.payment_status
                                                )}`}
                                            >
                                                {payment.payment_status || "Unknown"}
                                            </span>
                                        </div>

                                        <hr className="border-secondary" />

                                        {/* Show details */}
                                        <div className="row g-3">
                                            <div className="col-md-6">
                                                <small className="text-secondary">
                                                    Show Date
                                                </small>
                                                <p className="text-white mb-0">
                                                    {formatShowDate(payment.show_date)}
                                                </p>
                                            </div>

                                            <div className="col-md-6">
                                                <small className="text-secondary">
                                                    Show Time
                                                </small>
                                                <p className="text-white mb-0">
                                                    {formatTime(payment.show_time)}
                                                </p>
                                            </div>

                                            <div className="col-md-6">
                                                <small className="text-secondary">
                                                    Payment Date
                                                </small>
                                                <p className="text-white mb-0">
                                                    {formatDate(payment.payment_date)}
                                                </p>
                                            </div>

                                            <div className="col-md-6">
                                                <small className="text-secondary">
                                                    Payment Method
                                                </small>
                                                <p className="text-white mb-0">
                                                    {payment.payment_method || "Not available"}
                                                </p>
                                            </div>
                                        </div>

                                        <hr className="border-secondary" />

                                        {/* Transaction details */}
                                        <div className="row g-3">
                                            <div className="col-md-6">
                                                <small className="text-secondary">
                                                    Booking ID
                                                </small>
                                                <p className="text-white mb-0">
                                                    #{payment.booking_id}
                                                </p>
                                            </div>

                                            <div className="col-md-6">
                                                <small className="text-secondary">
                                                    Transaction Amount
                                                </small>
                                                <h4 className="movie-rating mb-0">
                                                    {payment.currency || "INR"}{" "}
                                                    {Number(payment.payment_amount || 0).toFixed(2)}
                                                </h4>
                                            </div>

                                            <div className="col-12">
                                                <small className="text-secondary">
                                                    Razorpay Payment ID
                                                </small>
                                                <p className="text-white mb-0 text-break">
                                                    {payment.razorpay_payment_id || "Not available"}
                                                </p>
                                            </div>

                                            <div className="col-12">
                                                <small className="text-secondary">
                                                    Razorpay Order ID
                                                </small>
                                                <p className="text-white mb-0 text-break">
                                                    {payment.razorpay_order_id || "Not available"}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}

export default Payment;
