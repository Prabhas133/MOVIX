
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_URL = "https://movix-backend.duckdns.org";

// LOAD RAZORPAY CHECKOUT SCRIPT
const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        if (window.Razorpay) {
            resolve(true);
            return;
        }

        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";

        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);

        document.body.appendChild(script);
    });
};

function SeatSelection() {
    const location = useLocation();
    const navigate = useNavigate();

    // RECEIVE DATA FROM MOVIE DETAILS
    const movie = location.state?.movie;
    const selectedShow = location.state?.show;

    const showId = selectedShow?.show_id;

    const [show, setShow] = useState(selectedShow || null);
    const [seats, setSeats] = useState([]);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState(false);

    // FETCH SEATS FROM FLASK
    const fetchSeats = async () => {
        try {
            const response = await axios.get(
                `${API_URL}/user/shows/${showId}/seats`,
                { withCredentials: true }
            );

            if (response.data.status === "success") {
                setShow(response.data.show);
                setSeats(response.data.seats || []);
            } else {
                toast.error("Unable to load seats");
            }
        } catch (error) {
            console.error("Seat fetching error:", error);

            toast.error(
                error.response?.data?.message ||
                "Unable to load seats"
            );
        } finally {
            setLoading(false);
        }
    };

    // VALIDATE NAVIGATION AND LOAD SEATS
    useEffect(() => {
        if (!movie || !selectedShow || !showId) {
            toast.error("Please select a movie and show first");
            navigate("/");
            return;
        }

        fetchSeats();
    }, [showId]);

    // SELECT / DESELECT SEATS
    const toggleSeat = (seat) => {
        if (seat.seat_status !== "available") {
            return;
        }

        setSelectedSeats((previous) => {
            if (previous.includes(seat.seat_number)) {
                return previous.filter(
                    (item) => item !== seat.seat_number
                );
            }

            if (previous.length >= 10) {
                toast.warning("Maximum 10 seats allowed");
                return previous;
            }

            return [...previous, seat.seat_number];
        });
    };

    // TOTAL AMOUNT
    const totalAmount =
        selectedSeats.length * Number(show?.ticket_price || 0);

    // INITIATE MOVIE PAYMENT
    const handleBooking = async () => {
        if (selectedSeats.length === 0) {
            toast.warning("Please select at least one seat");
            return;
        }

        setBooking(true);

        try {
            // STEP 1: LOAD RAZORPAY
            const scriptLoaded = await loadRazorpayScript();

            if (!scriptLoaded) {
                toast.error("Unable to load Razorpay Checkout");
                setBooking(false);
                return;
            }

            // STEP 2: INITIATE MOVIE PAYMENT
            const response = await axios.post(
                `${API_URL}/user/bookings/initiate-payment`,
                {
                    show_id: Number(showId),
                    seat_numbers: selectedSeats
                },
                { withCredentials: true }
            );

            if (response.data.status !== "success") {
                toast.error("Unable to initiate payment");
                setBooking(false);
                return;
            }

            const paymentData = response.data;

            // STEP 3: RAZORPAY CHECKOUT OPTIONS
            const options = {
                key: paymentData.razorpay_key_id,
                amount: paymentData.amount,
                currency: paymentData.currency,
                name: "MOVIX",
                description: `Movie tickets - ${movie?.movie_title || movie?.title
                    }`,
                order_id: paymentData.razorpay_order_id,

                theme: {
                    color: "#f04464"
                },

                // STEP 4: PAYMENT SUCCESS
                handler: async function (paymentResponse) {
                    try {
                        const verifyResponse = await axios.post(
                            `${API_URL}/user/bookings/verify-payment`,
                            {
                                razorpay_order_id:
                                    paymentResponse.razorpay_order_id,

                                razorpay_payment_id:
                                    paymentResponse.razorpay_payment_id,

                                razorpay_signature:
                                    paymentResponse.razorpay_signature
                            },
                            { withCredentials: true }
                        );

                        if (verifyResponse.data.status === "success") {
                            // Payment verified successfully.
                            // MyBookings fetches the confirmed booking from the backend.
                            navigate("/booking-confirmation", {
                                replace: true,
                                state: {
                                    bookingSuccess: true,
                                    bookingId: verifyResponse.data.booking_id
                                }
                            });
                        } else {
                            toast.error(
                                verifyResponse.data.message ||
                                "Payment verification failed"
                            );

                            setBooking(false);
                        }
                    } catch (error) {
                        console.error(
                            "Payment verification error:",
                            error
                        );

                        toast.error(
                            error.response?.data?.message ||
                            "Payment verification failed. Contact support if money was deducted."
                        );

                        setBooking(false);
                    }
                },

                // CUSTOMER CLOSES CHECKOUT
                modal: {
                    ondismiss: function () {
                        setBooking(false);
                        toast.info("Payment window closed");
                        fetchSeats();
                    }
                }
            };

            // STEP 5: CREATE CHECKOUT INSTANCE
            const razorpay = new window.Razorpay(options);

            // PAYMENT FAILURE
            razorpay.on("payment.failed", function (paymentError) {
                console.error(
                    "Razorpay payment failed:",
                    paymentError
                );

                toast.error(
                    paymentError.error?.description ||
                    "Payment failed. Please try again."
                );

                setBooking(false);
                fetchSeats();
            });

            // STEP 6: OPEN RAZORPAY
            razorpay.open();

        } catch (error) {
            console.error("Payment initiation error:", error);

            toast.error(
                error.response?.data?.message ||
                "Unable to initiate movie ticket payment"
            );

            setBooking(false);
            await fetchSeats();
        }
    };

    // LOADING
    if (loading) {
        return (
            <div
                className="container text-center text-white py-5"
                style={{
                    background: "#141414",
                    minHeight: "100vh"
                }}
            >
                <ToastContainer theme="dark" />

                <div
                    className="spinner-border"
                    style={{ color: "#f04464" }}
                />

                <p className="mt-3">Loading seats...</p>
            </div>
        );
    }

    // SHOW NOT AVAILABLE
    if (!show) {
        return (
            <div
                className="container text-center text-white py-5"
                style={{
                    background: "#141414",
                    minHeight: "100vh"
                }}
            >
                <ToastContainer theme="dark" />

                <h4>Show details unavailable</h4>

                <button
                    className="btn btn-outline-light mt-3"
                    onClick={() => navigate(-1)}
                >
                    Back to Movie
                </button>
            </div>
        );
    }

    return (
        <div
            className="container-fluid py-5"
            style={{
                background: "#141414",
                minHeight: "100vh",
                color: "white"
            }}
        >
            <ToastContainer theme="dark" />

            <div className="container">

                {/* BACK BUTTON */}
                <button
                    className="btn btn-outline-light mb-4"
                    onClick={() => navigate(-1)}
                >
                    ← Back to Showtimes
                </button>

                {/* PAGE TITLE */}
                <h2 className="fw-bold mb-2">
                    Select Your Seats
                </h2>

                <p className="text-secondary">
                    {movie?.movie_title || movie?.title}
                    {" | "}
                    {show.theatre_name}
                </p>

                {/* SHOW DETAILS */}
                <div
                    className="card p-3 mb-4"
                    style={{
                        background: "#1c1c27",
                        color: "white",
                        border: "1px solid #34343f"
                    }}
                >
                    <div className="row">

                        <div className="col-md-4 mb-3">
                            <small className="text-secondary">
                                Screen
                            </small>
                            <h6>{show.screen_name}</h6>
                        </div>

                        <div className="col-md-4 mb-3">
                            <small className="text-secondary">
                                Date & Time
                            </small>
                            <h6>
                                {show.show_date} | {show.show_time}
                            </h6>
                        </div>

                        <div className="col-md-4 mb-3">
                            <small className="text-secondary">
                                Ticket Price
                            </small>
                            <h6>
                                ₹{Number(show.ticket_price).toFixed(2)}
                            </h6>
                        </div>

                    </div>
                </div>

                {/* SEAT LAYOUT */}
                <div
                    className="card p-4"
                    style={{
                        background: "#1c1c27",
                        border: "1px solid #34343f",
                        color: "white"
                    }}
                >

                    {/* SCREEN */}
                    <div className="text-center mb-5">
                        <div
                            className="mx-auto mb-2"
                            style={{
                                width: "75%",
                                height: "5px",
                                background: "#f04464",
                                borderRadius: "50%"
                            }}
                        />

                        <small className="text-secondary">
                            SCREEN THIS SIDE
                        </small>
                    </div>

                    {/* SEAT LEGEND */}
                    <div className="d-flex justify-content-center flex-wrap gap-3 mb-4">

                        <span className="badge bg-secondary p-2">
                            Available
                        </span>

                        <span
                            className="badge p-2"
                            style={{ background: "#f04464" }}
                        >
                            Selected
                        </span>

                        <span className="badge bg-warning text-dark p-2">
                            Reserved
                        </span>

                        <span className="badge bg-dark border p-2">
                            Booked
                        </span>

                    </div>

                    {/* SEATS */}
                    {seats.length === 0 ? (

                        <div className="text-center py-4">
                            <p className="text-secondary">
                                No seats available for this show.
                            </p>
                        </div>

                    ) : (

                        <div className="d-flex flex-column align-items-center gap-3">

                            {Array.from(
                                {
                                    length: Math.ceil(seats.length / 10)
                                },
                                (_, rowIndex) => {

                                    const rowSeats = seats.slice(
                                        rowIndex * 10,
                                        rowIndex * 10 + 10
                                    );

                                    return (
                                        <div
                                            key={rowIndex}
                                            className="d-flex align-items-center gap-2 flex-wrap justify-content-center"
                                        >

                                            <span className="text-secondary me-2">
                                                {String.fromCharCode(
                                                    65 + rowIndex
                                                )}
                                            </span>

                                            {rowSeats.map((seat) => {

                                                const isSelected =
                                                    selectedSeats.includes(
                                                        seat.seat_number
                                                    );

                                                const isBooked =
                                                    seat.seat_status === "booked";

                                                const isReserved =
                                                    seat.seat_status === "reserved";

                                                const isUnavailable =
                                                    seat.seat_status !== "available";

                                                return (
                                                    <button
                                                        key={seat.seat_id}
                                                        type="button"
                                                        disabled={isUnavailable}
                                                        onClick={() =>
                                                            toggleSeat(seat)
                                                        }
                                                        title={
                                                            `${seat.seat_number} - ${seat.seat_status}`
                                                        }
                                                        style={{
                                                            width: "38px",
                                                            height: "35px",
                                                            borderRadius: "7px",
                                                            border: "1px solid #64748b",

                                                            background: isBooked
                                                                ? "#555"
                                                                : isReserved
                                                                    ? "#d97706"
                                                                    : isSelected
                                                                        ? "#f04464"
                                                                        : "#263447",

                                                            color: "white",

                                                            cursor: isUnavailable
                                                                ? "not-allowed"
                                                                : "pointer",

                                                            fontSize: "11px"
                                                        }}
                                                    >
                                                        {seat.seat_number}
                                                    </button>
                                                );
                                            })}

                                        </div>
                                    );
                                }
                            )}

                        </div>
                    )}

                    <hr className="border-secondary my-4" />

                    {/* BOOKING SUMMARY */}
                    <div className="row align-items-center">

                        <div className="col-md-7 mb-3">

                            <h6>Selected Seats</h6>

                            <p className="text-secondary mb-1">
                                {selectedSeats.length > 0
                                    ? selectedSeats.join(", ")
                                    : "No seats selected"}
                            </p>

                            <p className="text-secondary mb-0">
                                {selectedSeats.length} Tickets
                            </p>

                        </div>

                        <div className="col-md-5 text-md-end">

                            <h5>
                                Total: ₹{totalAmount.toFixed(2)}
                            </h5>

                            <button
                                className="btn w-100 mt-2"
                                style={{
                                    background: "#f04464",
                                    color: "white"
                                }}
                                disabled={
                                    selectedSeats.length === 0 ||
                                    booking ||
                                    seats.length === 0
                                }
                                onClick={handleBooking}
                            >
                                {booking
                                    ? "Processing..."
                                    : "Proceed to Payment"}
                            </button>

                        </div>

                    </div>

                </div>

            </div>
        </div>
    );
}

export default SeatSelection;
