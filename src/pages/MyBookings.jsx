
import { useEffect, useState, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_URL = "https://movix-backend.duckdns.org";

// Use only images hosted by the Flask server. No TMDB image URLs.
const getPosterUrl = (poster) => {
    const placeholder = "/placeholder-movie.png";

    if (!poster) return placeholder;

    const value = String(poster).trim();

    if (!value) return placeholder;

    // Allow a complete URL only when it points to this Flask server.
    if (value.startsWith(API_URL + "/")) {
        return value;
    }

    // Do not load external image URLs.
    if (value.startsWith("http://") || value.startsWith("https://")) {
        return placeholder;
    }

    // Flask static or uploads paths.
    if (value.startsWith("/static/") || value.startsWith("/uploads/")) {
        return `${API_URL}${value}`;
    }

    if (value.startsWith("static/") || value.startsWith("uploads/")) {
        return `${API_URL}/${value}`;
    }

    // Treat a filename stored in the database as a Flask upload.
    return `${API_URL}/static/uploads/${value}`;
};

// Format date
function formatDate(value) {
    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return String(value);
    }

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

// Format time
function formatTime(value) {
    if (!value) return "Not available";

    return String(value);
}

// Normalize seat values
function getSeats(value) {
    if (Array.isArray(value)) {
        return value;
    }

    if (!value) return [];

    return String(value)
        .split(",")
        .map((seat) => seat.trim())
        .filter(Boolean);
}

function MyBookings() {
    const location = useLocation();
    const navigate = useNavigate();

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedBooking, setSelectedBooking] = useState(null);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [isCancelling, setIsCancelling] = useState(false);
    const [cancelError, setCancelError] = useState("");
    const [cancelSuccess, setCancelSuccess] = useState("");

    // Fetch bookings from Flask
    const loadBookings = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(
                `${API_URL}/user/bookings`,
                {
                    withCredentials: true,
                }
            );

            const data = response.data;

            if (data.status !== "success") {
                throw new Error(
                    data.message || "Unable to fetch bookings."
                );
            }

            const bookingList = data.bookings || [];

            setBookings(
                Array.isArray(bookingList) ? bookingList : []
            );

        } catch (err) {
            console.error("Booking fetch error:", err);

            if (err.response?.status === 401) {
                setError("Please log in to view your bookings.");
            } else {
                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Unable to fetch booking details."
                );
            }

            setBookings([]);

        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadBookings();
    }, [loadBookings]);

    // Show confirmation after returning from successful Razorpay payment.
    // Clear navigation state so the toast does not repeat on refresh/navigation.
    useEffect(() => {
        if (location.state?.bookingSuccess) {
            toast.success(
                `Booking #${location.state.bookingId} confirmed successfully!`
            );

            navigate(location.pathname, {
                replace: true,
                state: null
            });
        }
    }, [location.state, location.pathname, navigate]);

    // Open cancellation confirmation
    const openCancelModal = (booking) => {
        setSelectedBooking(booking);
        setCancelError("");
        setCancelSuccess("");
        setShowCancelModal(true);
    };

    // Close cancellation popup
    const closeCancelModal = () => {
        if (isCancelling) return;

        setShowCancelModal(false);
        setSelectedBooking(null);
        setCancelError("");
    };

    // Cancel booking using Flask API
    const confirmCancelBooking = async () => {
        if (!selectedBooking || isCancelling) return;

        const bookingId = selectedBooking.booking_id;

        if (!bookingId) {
            setCancelError("Booking ID is missing.");
            return;
        }

        try {
            setIsCancelling(true);
            setCancelError("");

            const response = await axios.post(
                `${API_URL}/user/bookings/${bookingId}/cancel`,
                {},
                {
                    withCredentials: true,
                }
            );

            const data = response.data;

            if (data.status !== "success") {
                throw new Error(
                    data.message || "Unable to cancel booking."
                );
            }

            // Close popup and refresh database bookings
            setShowCancelModal(false);
            setSelectedBooking(null);

            setCancelSuccess(
                data.message || "Booking cancellation request successful."
            );

            await loadBookings();

        } catch (err) {
            console.error("Booking cancellation error:", err);

            setCancelError(
                err.response?.data?.message ||
                err.message ||
                "Unable to cancel booking. Please try again."
            );

        } finally {
            setIsCancelling(false);
        }
    };

    // Booking status badge
    const getBookingStatusClass = (status) => {
        switch (String(status || "").toLowerCase()) {
            case "confirmed":
                return "bg-success";

            case "cancelled":
                return "bg-danger";

            case "pending":
                return "bg-warning text-dark";

            default:
                return "bg-secondary";
        }
    };

    // Refund status badge
    const getRefundStatusClass = (status) => {
        switch (String(status || "").toLowerCase()) {
            case "processed":
            case "completed":
                return "bg-success";

            case "pending":
            case "processing":
                return "bg-warning text-dark";

            case "failed":
                return "bg-danger";

            case "not_applicable":
                return "bg-secondary";

            default:
                return "bg-secondary";
        }
    };

    return (
        <section className="container py-5">
            <ToastContainer position="top-right" autoClose={3000} theme="dark" />

            {/* Page heading */}
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">

                <div>
                    <p className="movix-tagline mb-2">
                        YOUR MOVIE PLANS
                    </p>

                    <h2 className="fw-bold">
                        My Bookings
                    </h2>

                    <p className="text-secondary mb-0">
                        View your movie tickets and booking details.
                    </p>
                </div>

                <button
                    className="btn btn-outline-light"
                    onClick={loadBookings}
                    disabled={loading}
                >
                    {loading ? "Refreshing..." : "↻ Refresh"}
                </button>

            </div>

            {/* Cancellation success message */}
            {cancelSuccess && (
                <div className="alert alert-success alert-dismissible fade show">
                    {cancelSuccess}

                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setCancelSuccess("")}
                    />
                </div>
            )}

            {/* Loading */}
            {loading && (
                <div className="text-center py-5">

                    <div
                        className="spinner-border text-danger"
                        role="status"
                    />

                    <p className="text-secondary mt-3">
                        Loading your bookings...
                    </p>

                </div>
            )}

            {/* Error */}
            {!loading && error && (
                <div className="alert alert-danger d-flex justify-content-between align-items-center flex-wrap gap-2">

                    <span>{error}</span>

                    <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={loadBookings}
                    >
                        Try Again
                    </button>

                </div>
            )}

            {/* No bookings */}
            {!loading && !error && bookings.length === 0 && (
                <div className="text-center py-5">

                    <i className="bi bi-ticket-perforated fs-1 text-secondary" />

                    <h4 className="mt-3">
                        No Bookings Found
                    </h4>

                    <p className="text-secondary">
                        Your booked movie tickets will appear here.
                    </p>

                    <Link to="/" className="btn movix-btn mt-3">
                        Explore Movies
                    </Link>

                </div>
            )}

            {/* Booking cards */}
            {!loading && !error && bookings.length > 0 && (
                <>

                    <p className="text-secondary mb-4">
                        {bookings.length} booking
                        {bookings.length !== 1 ? "s" : ""} found
                    </p>

                    <div className="row g-4">

                        {bookings.map((booking, index) => {

                            const seats = getSeats(
                                booking.seat_numbers
                            );

                            const bookingId = booking.booking_id;

                            const status = String(
                                booking.booking_status || "Unknown"
                            ).toLowerCase();

                            const refundStatus = String(
                                booking.refund_status || "not_applicable"
                            ).toLowerCase();

                            const posterUrl = getPosterUrl(
                                booking.poster
                            );

                            const canCancel = status === "confirmed";

                            return (

                                <div
                                    className="col-md-6 col-lg-4"
                                    key={bookingId || index}
                                >

                                    <div className="movie-card h-100 p-4">

                                        {/* Movie poster */}
                                        {posterUrl && (
                                            <img
                                                src={posterUrl}
                                                alt={
                                                    booking.movie_title ||
                                                    "Movie poster"
                                                }
                                                className="img-fluid rounded mb-3"
                                                style={{
                                                    width: "100%",
                                                    height: "280px",
                                                    objectFit: "cover",
                                                    backgroundColor: "#252530",
                                                }}
                                                onError={(event) => {
                                                event.currentTarget.onerror = null;
                                                event.currentTarget.src = "/placeholder-movie.png";
                                            }}
                                            />
                                        )}

                                        {/* Movie details */}
                                        <h4>
                                            {booking.movie_title || "Movie"}
                                        </h4>

                                        <p className="text-secondary mb-2">
                                            {booking.language || "Language unavailable"}
                                            {booking.genre
                                                ? ` • ${booking.genre}`
                                                : ""}
                                        </p>

                                        <hr />

                                        {/* Theatre details */}
                                        <p className="mb-2">
                                            <strong>Theatre:</strong>{" "}
                                            {booking.theatre_name || "Not available"}
                                        </p>

                                        <p className="mb-2">
                                            <strong>Address:</strong>{" "}
                                            {booking.theatre_address || "Not available"}
                                        </p>

                                        <p className="mb-2">
                                            <strong>Screen:</strong>{" "}
                                            {booking.screen_name || "Not available"}
                                        </p>

                                        <p className="mb-2">
                                            <strong>Show date:</strong>{" "}
                                            {formatDate(booking.show_date)}
                                        </p>

                                        <p className="mb-2">
                                            <strong>Show time:</strong>{" "}
                                            {formatTime(booking.show_time)}
                                        </p>

                                        <hr />

                                        {/* Seat details */}
                                        <h6 className="mb-3">
                                            Booked Seats
                                        </h6>

                                        <div className="d-flex flex-wrap gap-2 mb-3">

                                            {seats.length > 0 ? (
                                                seats.map((seat, seatIndex) => (

                                                    <span
                                                        key={`${seat}-${seatIndex}`}
                                                        className="badge bg-secondary p-2"
                                                    >
                                                        {seat}
                                                    </span>

                                                ))
                                            ) : (
                                                <span className="text-secondary">
                                                    Seat details unavailable
                                                </span>
                                            )}

                                        </div>

                                        <p className="mb-2">
                                            <strong>Tickets:</strong>{" "}
                                            {booking.total_seats ?? seats.length}
                                        </p>

                                        {/* Booking information */}
                                        <p className="mb-2">
                                            <strong>Booking ID:</strong>{" "}
                                            {bookingId || "Not available"}
                                        </p>

                                        <p className="mb-3">
                                            <strong>Booked on:</strong>{" "}
                                            {formatDate(booking.booked_at)}
                                        </p>

                                        {/* Booking status */}
                                        <div className="d-flex justify-content-between align-items-center mb-3">

                                            <strong>Booking Status</strong>

                                            <span
                                                className={`badge ${getBookingStatusClass(status)}`}
                                            >
                                                {booking.booking_status || "Unknown"}
                                            </span>

                                        </div>

                                        {/* Refund information */}
                                        {status === "cancelled" && (
                                            <div className="border rounded p-3 mb-3">

                                                <h6 className="mb-3">
                                                    Refund Information
                                                </h6>

                                                <div className="d-flex justify-content-between align-items-center mb-2">
                                                    <strong>Refund Status</strong>

                                                    <span
                                                        className={`badge ${getRefundStatusClass(refundStatus)}`}
                                                    >
                                                        {booking.refund_status || "Unknown"}
                                                    </span>
                                                </div>

                                                {booking.refund_id && (
                                                    <p className="small mb-2">
                                                        <strong>Refund ID:</strong>{" "}
                                                        {booking.refund_id}
                                                    </p>
                                                )}

                                                {booking.cancelled_at && (
                                                    <p className="small mb-0">
                                                        <strong>Cancelled on:</strong>{" "}
                                                        {formatDate(booking.cancelled_at)}
                                                    </p>
                                                )}

                                                <p className="small text-secondary mt-2 mb-0">
                                                    Refund processing time depends on your payment provider and bank.
                                                </p>

                                            </div>
                                        )}

                                        <hr />

                                        {/* Total amount */}
                                        <div className="d-flex justify-content-between align-items-center mb-3">

                                            <strong>Total Amount</strong>

                                            <strong className="movie-rating fs-5">
                                                ₹{Number(
                                                    booking.total_amount || 0
                                                ).toFixed(2)}
                                            </strong>

                                        </div>

                                        {/* Cancellation button */}
                                        {canCancel && (
                                            <button
                                                type="button"
                                                className="btn btn-outline-danger w-100"
                                                onClick={() => openCancelModal(booking)}
                                            >
                                                <i className="bi bi-x-circle me-2"></i>
                                                Cancel Booking
                                            </button>
                                        )}

                                        {status === "cancelled" && (
                                            <button
                                                type="button"
                                                className="btn btn-secondary w-100"
                                                disabled
                                            >
                                                <i className="bi bi-check-circle me-2"></i>
                                                Booking Cancelled
                                            </button>
                                        )}

                                        {status === "pending" && (
                                            <p className="small text-warning mb-0">
                                                Payment confirmation is pending.
                                            </p>
                                        )}

                                    </div>

                                </div>

                            );
                        })}

                    </div>

                </>
            )}

            {/* Cancellation confirmation modal */}
            {showCancelModal && selectedBooking && (
                <div
                    className="movix-cancel-overlay"
                    role="presentation"
                    onMouseDown={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            !isCancelling
                        ) {
                            closeCancelModal();
                        }
                    }}
                >

                    <div
                        className="movix-cancel-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="cancel-modal-title"
                    >

                        <div className="movix-cancel-header">

                            <h5
                                id="cancel-modal-title"
                                className="mb-0"
                            >
                                <i className="bi bi-exclamation-triangle me-2"></i>
                                Cancel Booking?
                            </h5>

                            <button
                                type="button"
                                className="btn-close btn-close-white"
                                aria-label="Close"
                                disabled={isCancelling}
                                onClick={closeCancelModal}
                            />

                        </div>

                        <div className="movix-cancel-body">

                            <p>
                                Are you sure you want to cancel this movie booking?
                            </p>

                            <div className="movix-cancel-details">

                                <p>
                                    <strong>Movie:</strong>{" "}
                                    {selectedBooking.movie_title || "Movie"}
                                </p>

                                <p>
                                    <strong>Booking ID:</strong>{" "}
                                    {selectedBooking.booking_id}
                                </p>

                                <p>
                                    <strong>Show date:</strong>{" "}
                                    {formatDate(selectedBooking.show_date)}
                                </p>

                                <p>
                                    <strong>Seats:</strong>{" "}
                                    {getSeats(selectedBooking.seat_numbers).join(", ") || "Not available"}
                                </p>

                                <p className="mb-0">
                                    <strong>Refund amount:</strong>{" "}
                                    ₹{Number(
                                        selectedBooking.total_amount || 0
                                    ).toFixed(2)}
                                </p>

                            </div>

                            <p className="small text-warning mt-3 mb-0">
                                A refund request will be sent to Razorpay.
                                Your seats will be released after the refund
                                request is accepted.
                            </p>

                            {cancelError && (
                                <div className="alert alert-danger mt-3 mb-0">
                                    {cancelError}
                                </div>
                            )}

                        </div>

                        <div className="movix-cancel-footer">

                            <button
                                type="button"
                                className="btn btn-outline-light"
                                disabled={isCancelling}
                                onClick={closeCancelModal}
                            >
                                Keep Booking
                            </button>

                            <button
                                type="button"
                                className="btn btn-danger"
                                disabled={isCancelling}
                                onClick={confirmCancelBooking}
                            >
                                {isCancelling
                                    ? "Processing..."
                                    : "Yes, Cancel Booking"}
                            </button>

                        </div>

                    </div>

                </div>
            )}

        </section>
    );
}

export default MyBookings;
