
import React, { useEffect, useState } from "react";
import axios from "axios";

const API = "https://movix-backend.duckdns.org";

function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [releasingId, setReleasingId] = useState(null);

  // Fetch pending bookings
  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API}/admin/bookings/pending`,
        { withCredentials: true }
      );

      if (response.data.status === "success") {
        setBookings(response.data.bookings || []);
      } else {
        setError(response.data.message || "Unable to fetch bookings");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load pending bookings"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Release expired booking
  const releaseBooking = async (bookingId) => {
    const confirmRelease = window.confirm(
      `Are you sure you want to release booking #${bookingId}?`
    );

    if (!confirmRelease) return;

    try {
      setReleasingId(bookingId);
      setError("");

      const response = await axios.post(
        `${API}/admin/bookings/${bookingId}/release`,
        {},
        { withCredentials: true }
      );

      if (response.data.status === "success") {
        alert(response.data.message);
        await fetchBookings();
      }
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to release booking"
      );
    } finally {
      setReleasingId(null);
    }
  };

  if (loading) {
    return (
      <div className="container text-center mt-5">
        <div className="spinner-border text-danger"></div>
        <p className="mt-2">Loading bookings...</p>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4 admin-bookings">

      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold">Booking Management</h2>
          <p className="text-muted mb-0">
            Manage pending bookings and expired reservations.
          </p>
        </div>

        <button
          className="btn btn-dark"
          onClick={fetchBookings}
        >
          <i className="bi bi-arrow-clockwise me-2"></i>
          Refresh
        </button>
      </div>

      <div className="row mb-4">
        <div className="col-md-4">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h6 className="text-muted">Pending Bookings</h6>
              <h3 className="fw-bold text-warning">
                {bookings.length}
              </h3>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      <div className="card shadow-sm border-0">
        <div className="card-body">

          <h5 className="fw-bold mb-3">Pending Reservations</h5>

          {bookings.length === 0 ? (
            <div className="text-center py-5">
              <h5>No Pending Bookings</h5>
              <p className="text-muted">
                There are currently no pending reservations.
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">

                <thead className="table-dark">
                  <tr>
                    <th>Booking ID</th>
                    <th>Show ID</th>
                    <th>Show Date</th>
                    <th>Show Time</th>
                    <th>Seats</th>
                    <th>Total Seats</th>
                    <th>Amount</th>
                    <th>Reservation Until</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.booking_id}>
                      <td>#{booking.booking_id}</td>

                      <td>{booking.show_id}</td>

                      <td>{booking.show_date}</td>

                      <td>{booking.show_time}</td>

                      <td>
                        {booking.seat_numbers || "N/A"}
                      </td>

                      <td>{booking.total_seats}</td>

                      <td>
                        ₹{Number(booking.total_amount).toFixed(2)}
                      </td>

                      <td>
                        {booking.reserved_until || "Expired"}
                      </td>

                      <td>
                        <span className="badge bg-warning text-dark">
                          {booking.booking_status}
                        </span>
                      </td>

                      <td>
                        <button
                          className="btn btn-sm btn-danger"
                          disabled={releasingId === booking.booking_id}
                          onClick={() =>
                            releaseBooking(booking.booking_id)
                          }
                        >
                          {releasingId === booking.booking_id
                            ? "Releasing..."
                            : "Release Seats"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default AdminBookings;
