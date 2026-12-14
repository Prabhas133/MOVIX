import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { QRCodeSVG } from "qrcode.react";

const API_URL = "https://movix-backend.duckdns.org";

function Confirmation() {
  const navigate = useNavigate();
  const location = useLocation();

  const bookingId =
    location.state?.bookingId ||
    location.state?.booking_id ||
    location.state?.bookingId;

  const [booking, setBooking] = useState(location.state?.booking || null);
  const [loading, setLoading] = useState(!location.state?.booking);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!bookingId) {
      setError("Booking reference is missing. Please check My Bookings.");
      setLoading(false);
      return;
    }

    // Fetch the saved booking from Flask. Do not depend on temporary
    // checkout state because Razorpay verification only returns booking_id.
    const fetchBooking = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `${API_URL}/user/bookings`,
          { withCredentials: true }
        );

        if (response.data.status !== "success") {
          throw new Error(
            response.data.message || "Unable to load booking details."
          );
        }

        const savedBookings = response.data.bookings || [];
        const matchedBooking = savedBookings.find(
          (item) => String(item.booking_id) === String(bookingId)
        );

        if (!matchedBooking) {
          throw new Error(
            "Booking was not found. Please check My Bookings."
          );
        }

        if (
          String(matchedBooking.booking_status || "").toLowerCase() !==
          "confirmed"
        ) {
          throw new Error("This booking is not confirmed yet.");
        }

        setBooking(matchedBooking);
      } catch (err) {
        console.error("Confirmation fetch error:", err);
        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to load confirmation details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [bookingId]);

  const seats = useMemo(() => {
    const value = booking?.seat_numbers;
    if (Array.isArray(value)) return value;
    if (!value) return [];
    return String(value).split(",").map((seat) => seat.trim()).filter(Boolean);
  }, [booking]);

  const posterUrl = useMemo(() => {
    const poster = booking?.poster;
    if (!poster) return "/placeholder-movie.png";

    const value = String(poster).trim();
    if (value.startsWith("http://") || value.startsWith("https://")) {
      return value;
    }
    if (value.startsWith("/static/") || value.startsWith("/uploads/")) {
      return `${API_URL}${value}`;
    }
    if (value.startsWith("/")) {
      return `https://image.tmdb.org/t/p/w500${value}`;
    }
    if (value.startsWith("static/") || value.startsWith("uploads/")) {
      return `${API_URL}/${value}`;
    }
    return `${API_URL}/static/uploads/${value}`;
  }, [booking]);

  if (loading) {
    return (
      <section className="container py-5 text-center text-white">
        <div className="spinner-border text-danger" />
        <p className="text-secondary mt-3">Loading your ticket...</p>
      </section>
    );
  }

  if (error || !booking) {
    return (
      <section className="container py-5 text-center">
        <h2 className="text-white">Booking confirmation unavailable</h2>
        <p className="text-secondary">{error || "Booking details not found."}</p>
        <button className="btn movix-btn mt-3" onClick={() => navigate("/my-bookings")}>
          Go to My Bookings
        </button>
      </section>
    );
  }

  const ticketVerificationUrl = `${API_URL}/ticket/verify/${booking.booking_id}`;

  return (
    <section className="container py-5">
      <div className="confirmation-card mx-auto">
        <div className="confirmation-icon">✓</div>

        <p className="movix-tagline text-center mt-3">YOUR MOVIX EXPERIENCE</p>
        <h1 className="text-center fw-bold">Booking Confirmed!</h1>
        <p className="text-secondary text-center mb-4">
          Your payment was verified and your ticket is ready.
        </p>

        <div className="confirmation-movie d-flex gap-3 mb-4">
          <img
            src={posterUrl}
            alt={booking.movie_title || "Movie poster"}
            className="payment-poster"
            onError={(event) => {
              event.currentTarget.src = "/placeholder-movie.png";
            }}
          />
          <div>
            <h4>{booking.movie_title || "Movie"}</h4>
            <p className="text-secondary mb-1">
              {booking.language || "Language unavailable"}
            </p>
            <p className="text-secondary mb-1">
              {booking.show_time || "Show time unavailable"}
            </p>
            <p className="text-secondary mb-0">{seats.length} ticket(s)</p>
          </div>
        </div>

        <hr />

        <div className="confirmation-detail">
          <span>Theatre</span>
          <strong>{booking.theatre_name || "Not available"}</strong>
        </div>
        <div className="confirmation-detail">
          <span>Screen</span>
          <strong>{booking.screen_name || "Not available"}</strong>
        </div>
        <div className="confirmation-detail">
          <span>Show Date</span>
          <strong>{booking.show_date || "Not available"}</strong>
        </div>
        <div className="confirmation-detail">
          <span>Booking Reference</span>
          <strong>{booking.booking_id}</strong>
        </div>
        <div className="confirmation-detail">
          <span>Booking Status</span>
          <strong className="text-success">Confirmed</strong>
        </div>

        <hr />

        <h5 className="mb-3">Booked Seats</h5>
        {seats.length ? (
          <div className="d-flex flex-wrap gap-2 mb-3">
            {seats.map((seat) => (
              <span className="badge bg-secondary p-2" key={seat}>
                {seat}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-secondary">Seat details unavailable.</p>
        )}

        <div className="confirmation-detail total-row">
          <span>Total Amount</span>
          <strong>
            ₹{Number(booking.total_amount || 0).toFixed(2)}
          </strong>
        </div>

        <hr />

        <div className="movix-qr-ticket text-center mt-4 p-4">
          <h5 className="fw-bold mb-2">
            <i className="bi bi-qr-code me-2" />
            Your Digital Ticket
          </h5>
          <p className="text-secondary small mb-3">
            Scan this QR code to verify your MOVIX ticket.
          </p>
          <div className="movix-qr-code d-inline-block bg-white p-3 rounded-3">
            <QRCodeSVG
              value={ticketVerificationUrl}
              size={190}
              level="M"
              includeMargin
            />
          </div>
          <p className="small mt-3 mb-1">
            Booking ID: <strong>{booking.booking_id}</strong>
          </p>
          <p className="text-secondary small mb-0">
            Keep this QR code safe and present it at the theatre.
          </p>
        </div>

        <button
          className="btn movix-btn w-100 mt-3"
          onClick={() => navigate("/my-bookings")}
        >
          My Bookings
        </button>
        <button
          className="btn btn-outline-light w-100 mt-3"
          onClick={() => window.print()}
        >
          <i className="bi bi-printer me-2" />
          Print Ticket
        </button>
      </div>
    </section>
  );
}

export default Confirmation;
