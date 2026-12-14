
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
    FaBuilding,
    FaDesktop,
    FaChair,
    FaPlus
} from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function AdminAddScreen() {
    const navigate = useNavigate();

    const [theatres, setTheatres] = useState([]);
    const [theatreId, setTheatreId] = useState("");
    const [screenName, setScreenName] = useState("");
    const [totalSeats, setTotalSeats] = useState("");
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchTheatres();
    }, []);

    const fetchTheatres = async () => {
        try {
            setLoading(true);

            const response = await axios.get(
                "https://movix-backend.duckdns.org/admin/theatres",
                { withCredentials: true }
            );

            if (response.data.status === "success") {
                setTheatres(response.data.theatres || []);
            }
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to load theatres"
            );
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!theatreId || !screenName.trim() || !totalSeats) {
            toast.error("Please fill all fields");
            return;
        }

        if (!Number.isInteger(Number(totalSeats)) || Number(totalSeats) <= 0) {
            toast.error("Enter a valid seat capacity");
            return;
        }

        try {
            setSaving(true);

            const response = await axios.post(
                "https://movix-backend.duckdns.org/admin/screens/add",
                {
                    theatre_id: Number(theatreId),
                    screen_name: screenName.trim(),
                    total_seats: Number(totalSeats)
                },
                { withCredentials: true }
            );

            if (response.data.status === "success") {
                toast.success("Screen added successfully!");
                setTheatreId("");
                setScreenName("");
                setTotalSeats("");
            }
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to add screen"
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="add-screen-page">
            <ToastContainer theme="dark" position="top-right" />

            <div className="screen-heading">
                <div>
                    <h2>Screen Management</h2>
                    <p>Add a new screen to a theatre</p>
                </div>
                <FaDesktop className="screen-heading-icon" />
            </div>

            <div className="screen-form-card">
                <div className="screen-form-title">
                    <FaPlus />
                    <h3>Add New Screen</h3>
                </div>

                <form onSubmit={handleSubmit}>
                    <label>Select Theatre</label>
                    <div className="screen-input">
                        <FaBuilding />
                        <select
                            value={theatreId}
                            onChange={(e) => setTheatreId(e.target.value)}
                            disabled={loading}
                        >
                            <option value="">
                                {loading ? "Loading theatres..." : "Select Theatre"}
                            </option>

                            {theatres.map((theatre) => (
                                <option
                                    key={theatre.theatre_id}
                                    value={theatre.theatre_id}
                                >
                                    {theatre.theatre_name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {!loading && theatres.length === 0 && (
                        <p className="screen-warning">
                            No theatres found. Please add a theatre first.
                        </p>
                    )}

                    <label>Screen Name</label>
                    <div className="screen-input">
                        <FaDesktop />
                        <input
                            type="text"
                            placeholder="Example: Screen 1"
                            value={screenName}
                            onChange={(e) => setScreenName(e.target.value)}
                        />
                    </div>

                    <label>Total Seats</label>
                    <div className="screen-input">
                        <FaChair />
                        <input
                            type="number"
                            min="1"
                            placeholder="Enter seating capacity"
                            value={totalSeats}
                            onChange={(e) => setTotalSeats(e.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={saving || loading || theatres.length === 0}
                    >
                        <FaPlus />
                        {saving ? "Adding Screen..." : "Add Screen"}
                    </button>
                </form>
            </div>

            <style>{`
                .add-screen-page {
                    min-height: 100vh;
                    padding: 30px;
                    background: #141414;
                    color: white;
                }

                .screen-heading {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 30px;
                }

                .screen-heading h2 {
                    font-size: 27px;
                    font-weight: 700;
                }

                .screen-heading p {
                    color: #a8a8b8;
                }

                .screen-heading-icon {
                    color: #f04464;
                    font-size: 38px;
                }

                .screen-form-card {
                    max-width: 650px;
                    padding: 30px;
                    background: #1c1c27;
                    border: 1px solid #30303d;
                    border-radius: 12px;
                }

                .screen-form-title {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    color: #f04464;
                    margin-bottom: 25px;
                }

                .screen-form-title h3 {
                    color: white;
                    font-size: 21px;
                    margin: 0;
                }

                .screen-form-card label {
                    display: block;
                    margin: 18px 0 9px;
                    font-weight: 600;
                }

                .screen-input {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 0 14px;
                    background: #252632;
                    border: 1px solid #383846;
                    border-radius: 7px;
                }

                .screen-input svg {
                    color: #f04464;
                    flex-shrink: 0;
                }

                .screen-input input,
                .screen-input select {
                    width: 100%;
                    padding: 14px 0;
                    background: transparent;
                    border: none;
                    outline: none;
                    color: white;
                    font-size: 15px;
                }

                .screen-input select option {
                    background: #252632;
                    color: white;
                }

                .screen-input input::placeholder {
                    color: #858594;
                }

                .screen-warning {
                    color: #f59e0b;
                    font-size: 13px;
                    margin-top: 8px;
                }

                .screen-form-card form > button {
                    width: 100%;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    gap: 10px;
                    margin-top: 28px;
                    padding: 13px;
                    border: none;
                    border-radius: 7px;
                    background: #f04464;
                    color: white;
                    font-weight: 600;
                    cursor: pointer;
                }

                .screen-form-card form > button:hover {
                    background: #d93455;
                }

                .screen-form-card form > button:disabled {
                    opacity: .6;
                    cursor: not-allowed;
                }

                @media(max-width: 576px) {
                    .add-screen-page {
                        padding: 20px 14px;
                    }

                    .screen-form-card {
                        padding: 20px;
                    }

                    .screen-heading h2 {
                        font-size: 22px;
                    }
                }
            `}</style>
        </div>
    );
}

export default AdminAddScreen;
