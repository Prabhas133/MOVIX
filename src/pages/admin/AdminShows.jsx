
import React, { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";

const API_URL = "https://movix-backend.duckdns.org";

function AdminShows() {
    const [shows, setShows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deletingId, setDeletingId] = useState(null);
    const [saving, setSaving] = useState(false);

    const [selectedShow, setSelectedShow] = useState(null);

    const [formData, setFormData] = useState({
        show_date: "",
        show_time: "",
        ticket_price: ""
    });

    // FETCH SHOWS
    const fetchShows = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(`${API_URL}/admin/shows`, {
                withCredentials: true
            });

            if (response.data.status === "success") {
                setShows(response.data.shows || []);
            } else {
                setError(response.data.message || "Unable to fetch shows");
            }
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || "Server connection failed");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchShows();
    }, []);

    // OPEN EDIT MODAL
    const handleEdit = (show) => {
        setSelectedShow(show);

        setFormData({
            show_date: show.show_date,
            show_time: show.show_time?.slice(0, 5) || "",
            ticket_price: show.ticket_price
        });
    };

    // HANDLE INPUT
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // UPDATE SHOW
    const handleUpdate = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);

            const payload = {
                movie_id: selectedShow.movie_id,
                theatre_id: selectedShow.theatre_id,
                screen_id: selectedShow.screen_id,
                show_date: formData.show_date,
                show_time: formData.show_time,
                ticket_price: Number(formData.ticket_price)
            };

            const response = await axios.put(
                `${API_URL}/admin/shows/update/${selectedShow.show_id}`,
                payload,
                { withCredentials: true }
            );

            if (response.data.status === "success") {
                toast.success("Show updated successfully!");

                setSelectedShow(null);
                await fetchShows();
            } else {
                toast.error(response.data.message || "Unable to update show");
            }

        } catch (err) {
            console.error("Update show error:", err);

            toast.error(
                err.response?.data?.message || "Update failed!"
            );
        } finally {
            setSaving(false);
        }
    };

    // DELETE SHOW
    const handleDelete = async (showId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this show?"
        );

        if (!confirmDelete) return;

        try {
            setDeletingId(showId);

            const response = await axios.delete(
                `${API_URL}/admin/shows/delete/${showId}`,
                { withCredentials: true }
            );

            if (response.data.status === "success") {
                toast.success("Show deleted successfully!");

                setShows((prev) =>
                    prev.filter((show) => show.show_id !== showId)
                );
            } else {
                toast.error(response.data.message || "Unable to delete show");
            }

        } catch (err) {
            console.error("Delete show error:", err);

            toast.error(
                err.response?.data?.message || "Delete failed!"
            );
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div
            className="container-fluid py-4 px-3 px-md-4"
            style={{
                backgroundColor: "#141414",
                minHeight: "100vh",
                color: "#fff"
            }}
        >
            {/* HEADER */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
                <div>
                    <h2 className="fw-bold mb-1">Manage Shows</h2>
                    <p className="mb-0" style={{ color: "#aaa" }}>
                        View and manage scheduled movie shows
                    </p>
                </div>

                <button
                    className="btn text-white px-4"
                    style={{ backgroundColor: "#f04464" }}
                    onClick={fetchShows}
                    disabled={loading}
                >
                    <i className="bi bi-arrow-clockwise me-2"></i>
                    Refresh
                </button>
            </div>

            {/* TOTAL SHOWS */}
            <div
                className="card border-0 mb-4"
                style={{ backgroundColor: "#1c1c27", color: "#fff" }}
            >
                <div className="card-body d-flex justify-content-between align-items-center">
                    <span style={{ color: "#ccc" }}>Total Shows</span>
                    <h4 className="mb-0 fw-bold" style={{ color: "#f04464" }}>
                        {shows.length}
                    </h4>
                </div>
            </div>

            {/* SHOWS TABLE */}
            <div
                className="card border-0"
                style={{ backgroundColor: "#1c1c27", color: "#fff" }}
            >
                <div className="card-body">
                    {loading ? (
                        <div className="text-center py-5">
                            <div
                                className="spinner-border"
                                style={{ color: "#f04464" }}
                            />
                            <p className="mt-3 text-secondary">Loading shows...</p>
                        </div>
                    ) : error ? (
                        <div className="alert alert-danger">{error}</div>
                    ) : shows.length === 0 ? (
                        <div className="text-center py-5">
                            <h5>No Shows Available</h5>
                            <p className="text-secondary">
                                No scheduled shows found.
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-dark table-hover align-middle mb-0">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Movie</th>
                                        <th>Theatre</th>
                                        <th>Screen</th>
                                        <th>Date</th>
                                        <th>Time</th>
                                        <th>Price</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {shows.map((show) => (
                                        <tr key={show.show_id}>
                                            <td>{show.show_id}</td>
                                            <td className="fw-semibold">
                                                {show.movie_title}
                                            </td>
                                            <td>{show.theatre_name}</td>
                                            <td>{show.screen_name}</td>
                                            <td>{show.show_date}</td>
                                            <td>{show.show_time}</td>

                                            <td style={{ color: "#f04464" }}>
                                                ₹{show.ticket_price}
                                            </td>

                                            <td>
                                                <div className="d-flex gap-2">
                                                    <button
                                                        className="btn btn-sm btn-outline-info"
                                                        title="Edit Show"
                                                        onClick={() => handleEdit(show)}
                                                    >
                                                        <i className="bi bi-pencil-square"></i>
                                                    </button>

                                                    <button
                                                        className="btn btn-sm btn-outline-danger"
                                                        title="Delete Show"
                                                        disabled={deletingId === show.show_id}
                                                        onClick={() => handleDelete(show.show_id)}
                                                    >
                                                        {deletingId === show.show_id ? (
                                                            <span className="spinner-border spinner-border-sm" />
                                                        ) : (
                                                            <i className="bi bi-trash"></i>
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* EDIT SHOW MODAL */}
            {selectedShow && (
                <div
                    className="modal show d-block"
                    tabIndex="-1"
                    style={{ backgroundColor: "rgba(0,0,0,0.75)" }}
                >
                    <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
                        <div
                            className="modal-content border-0"
                            style={{
                                backgroundColor: "#1c1c27",
                                color: "#fff"
                            }}
                        >
                            <form onSubmit={handleUpdate}>
                                <div className="modal-header border-secondary">
                                    <h5 className="modal-title fw-bold">
                                        Edit Show #{selectedShow.show_id}
                                    </h5>

                                    <button
                                        type="button"
                                        className="btn-close btn-close-white"
                                        onClick={() => setSelectedShow(null)}
                                        disabled={saving}
                                    ></button>
                                </div>

                                <div className="modal-body">
                                    {/* MOVIE */}
                                    <div className="mb-3">
                                        <label className="form-label">Movie</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={selectedShow.movie_title}
                                            disabled
                                        />
                                    </div>

                                    {/* THEATRE */}
                                    <div className="mb-3">
                                        <label className="form-label">Theatre</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={selectedShow.theatre_name}
                                            disabled
                                        />
                                    </div>

                                    {/* SCREEN */}
                                    <div className="mb-3">
                                        <label className="form-label">Screen</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={selectedShow.screen_name}
                                            disabled
                                        />
                                    </div>

                                    {/* DATE */}
                                    <div className="mb-3">
                                        <label className="form-label">Show Date</label>
                                        <input
                                            type="date"
                                            name="show_date"
                                            className="form-control"
                                            value={formData.show_date}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    {/* TIME */}
                                    <div className="mb-3">
                                        <label className="form-label">Show Time</label>
                                        <input
                                            type="time"
                                            name="show_time"
                                            className="form-control"
                                            value={formData.show_time}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    {/* PRICE */}
                                    <div className="mb-3">
                                        <label className="form-label">Ticket Price (₹)</label>
                                        <input
                                            type="number"
                                            name="ticket_price"
                                            className="form-control"
                                            value={formData.ticket_price}
                                            onChange={handleChange}
                                            min="1"
                                            step="0.01"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="modal-footer border-secondary">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => setSelectedShow(null)}
                                        disabled={saving}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="btn text-white"
                                        style={{ backgroundColor: "#f04464" }}
                                        disabled={saving}
                                    >
                                        {saving ? "Updating..." : "Update Show"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminShows;
