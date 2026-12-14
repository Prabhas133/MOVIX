
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import {
    FaDesktop,
    FaBuilding,
    FaChair,
    FaSave,
    FaArrowLeft
} from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function AdminEditScreen() {
    const { screen_id } = useParams();
    const navigate = useNavigate();

    const [theatres, setTheatres] = useState([]);
    const [theatreId, setTheatreId] = useState("");
    const [screenName, setScreenName] = useState("");
    const [totalSeats, setTotalSeats] = useState("");
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        fetchDetails();
    }, [screen_id]);

    const fetchDetails = async () => {
        try {
            setLoading(true);

            const [screenResponse, theatreResponse] = await Promise.all([
                axios.get("https://movix-backend.duckdns.org/admin/screens", {
                    withCredentials: true
                }),
                axios.get("https://movix-backend.duckdns.org/admin/theatres", {
                    withCredentials: true
                })
            ]);

            const screen = screenResponse.data.screens.find(
                item => String(item.screen_id) === String(screen_id)
            );

            if (!screen) {
                toast.error("Screen not found");
                navigate("/admin/screens");
                return;
            }

            setTheatres(theatreResponse.data.theatres || []);
            setTheatreId(String(screen.theatre_id));
            setScreenName(screen.screen_name);
            setTotalSeats(String(screen.total_seats));

        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to fetch screen details"
            );
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async (e) => {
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
            setUpdating(true);

            const response = await axios.put(
                `https://movix-backend.duckdns.org/admin/screens/update/${screen_id}`,
                {
                    theatre_id: Number(theatreId),
                    screen_name: screenName.trim(),
                    total_seats: Number(totalSeats)
                },
                { withCredentials: true }
            );

            if (response.data.status === "success") {
                toast.success("Screen updated successfully!");

                setTimeout(() => {
                    navigate("/admin/screens");
                }, 1000);
            }

        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to update screen"
            );
        } finally {
            setUpdating(false);
        }
    };

    if (loading) {
        return (
            <div className="edit-screen-loading">
                Loading screen details...
            </div>
        );
    }

    return (
        <div className="edit-screen-page">
            <ToastContainer theme="dark" position="top-right" />

            <div className="edit-screen-header">
                <div>
                    <h2>Edit Screen</h2>
                    <p>Update screen information</p>
                </div>

                <button
                    className="screen-back-btn"
                    onClick={() => navigate("/admin/screens")}
                >
                    <FaArrowLeft /> Back
                </button>
            </div>

            <div className="edit-screen-card">
                <h3><FaDesktop /> Screen Details</h3>

                <form onSubmit={handleUpdate}>
                    <label>Select Theatre</label>

                    <div className="edit-screen-input">
                        <FaBuilding />
                        <select
                            value={theatreId}
                            onChange={e => setTheatreId(e.target.value)}
                        >
                            <option value="">Select Theatre</option>
                            {theatres.map(theatre => (
                                <option
                                    key={theatre.theatre_id}
                                    value={theatre.theatre_id}
                                >
                                    {theatre.theatre_name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <label>Screen Name</label>

                    <div className="edit-screen-input">
                        <FaDesktop />
                        <input
                            type="text"
                            value={screenName}
                            onChange={e => setScreenName(e.target.value)}
                            placeholder="Enter screen name"
                        />
                    </div>

                    <label>Total Seats</label>

                    <div className="edit-screen-input">
                        <FaChair />
                        <input
                            type="number"
                            min="1"
                            value={totalSeats}
                            onChange={e => setTotalSeats(e.target.value)}
                            placeholder="Enter total seats"
                        />
                    </div>

                    <button type="submit" disabled={updating}>
                        <FaSave />
                        {updating ? "Updating..." : "Update Screen"}
                    </button>
                </form>
            </div>

            <style>{`
                .edit-screen-page {
                    min-height: 100vh;
                    background: #141414;
                    color: white;
                    padding: 30px;
                }

                .edit-screen-loading {
                    min-height: 100vh;
                    display: grid;
                    place-items: center;
                    background: #141414;
                    color: white;
                }

                .edit-screen-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 15px;
                    margin-bottom: 30px;
                }

                .edit-screen-header h2 {
                    font-size: 27px;
                    font-weight: 700;
                }

                .edit-screen-header p {
                    color: #a8a8b8;
                }

                .edit-screen-card {
                    max-width: 650px;
                    padding: 30px;
                    background: #1c1c27;
                    border: 1px solid #30303d;
                    border-radius: 12px;
                }

                .edit-screen-card h3 {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    margin-bottom: 25px;
                    font-size: 21px;
                }

                .edit-screen-card h3 svg,
                .edit-screen-input svg {
                    color: #f04464;
                    flex-shrink: 0;
                }

                .edit-screen-card label {
                    display: block;
                    font-weight: 600;
                    margin: 18px 0 9px;
                }

                .edit-screen-input {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 0 14px;
                    background: #252632;
                    border: 1px solid #383846;
                    border-radius: 7px;
                }

                .edit-screen-input input,
                .edit-screen-input select {
                    width: 100%;
                    padding: 14px 0;
                    background: transparent;
                    border: none;
                    outline: none;
                    color: white;
                }

                .edit-screen-input select option {
                    background: #252632;
                    color: white;
                }

                .edit-screen-card form > button {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    gap: 10px;
                    width: 100%;
                    margin-top: 28px;
                    padding: 13px;
                    border: none;
                    border-radius: 7px;
                    background: #f04464;
                    color: white;
                    font-weight: 600;
                    cursor: pointer;
                }

                .edit-screen-card form > button:hover {
                    background: #d93455;
                }

                .edit-screen-card form > button:disabled {
                    opacity: .6;
                    cursor: not-allowed;
                }

                .screen-back-btn {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 10px 15px;
                    background: #252632;
                    border: 1px solid #414252;
                    border-radius: 7px;
                    color: white;
                }

                @media(max-width: 576px) {
                    .edit-screen-page {
                        padding: 20px 14px;
                    }

                    .edit-screen-card {
                        padding: 20px;
                    }

                    .edit-screen-header h2 {
                        font-size: 22px;
                    }
                }
            `}</style>
        </div>
    );
}

export default AdminEditScreen;
