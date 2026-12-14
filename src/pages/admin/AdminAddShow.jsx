
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
    FaFilm,
    FaBuilding,
    FaDesktop,
    FaCalendarAlt,
    FaClock,
    FaTicketAlt,
    FaPlus
} from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API = "https://movix-backend.duckdns.org";

function AdminAddShow() {
    const navigate = useNavigate();

    const [movies, setMovies] = useState([]);
    const [theatres, setTheatres] = useState([]);
    const [screens, setScreens] = useState([]);

    const [movieId, setMovieId] = useState("");
    const [theatreId, setTheatreId] = useState("");
    const [screenId, setScreenId] = useState("");
    const [showDate, setShowDate] = useState("");
    const [showTime, setShowTime] = useState("");
    const [ticketPrice, setTicketPrice] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchDropdownData();
    }, []);


    const fetchDropdownData = async () => {
        try {
            setLoading(true);

            // Fetch movies first
            const movieResponse = await axios.get(
                `${API}/admin/movies`,
                { withCredentials: true }
            );

            if (movieResponse.data.status !== "success") {
                throw new Error("Unable to fetch movies");
            }

            setMovies(movieResponse.data.movies || []);

            // Fetch theatres second
            const theatreResponse = await axios.get(
                `${API}/admin/theatres`,
                { withCredentials: true }
            );

            if (theatreResponse.data.status !== "success") {
                throw new Error("Unable to fetch theatres");
            }

            setTheatres(theatreResponse.data.theatres || []);

            // Fetch screens third
            const screenResponse = await axios.get(
                `${API}/admin/screens`,
                { withCredentials: true }
            );

            if (screenResponse.data.status !== "success") {
                throw new Error("Unable to fetch screens");
            }

            setScreens(screenResponse.data.screens || []);

        } catch (error) {
            console.error(
                "Dropdown fetching error:",
                error.response?.data || error
            );

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to load show details"
            );

        } finally {
            setLoading(false);
        }
    };


    const filteredScreens = screens.filter(
        screen => String(screen.theatre_id) === String(theatreId)
    );

    const handleTheatreChange = (e) => {
        setTheatreId(e.target.value);
        setScreenId("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!movieId || !theatreId || !screenId ||
            !showDate || !showTime || !ticketPrice) {
            toast.error("Please fill all fields");
            return;
        }

        if (!Number.isFinite(Number(ticketPrice)) ||
            Number(ticketPrice) <= 0) {
            toast.error("Enter a valid ticket price");
            return;
        }

        try {
            setSaving(true);

            const response = await axios.post(
                `${API}/admin/shows/add`,
                {
                    movie_id: Number(movieId),
                    theatre_id: Number(theatreId),
                    screen_id: Number(screenId),
                    show_date: showDate,
                    show_time: showTime,
                    ticket_price: Number(ticketPrice)
                },
                { withCredentials: true }
            );

            if (response.data.status === "success") {
                toast.success("Show added successfully!");

                setMovieId("");
                setTheatreId("");
                setScreenId("");
                setShowDate("");
                setShowTime("");
                setTicketPrice("");
            }

        } catch (error) {
            console.error(
                "Add show error:",
                error.response?.data || error
            );

            toast.error(
                error.response?.data?.message || "Unable to add show"
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="add-show-page">
            <ToastContainer theme="dark" position="top-right" />

            <div className="show-heading">
                <div>
                    <h2>Show Management</h2>
                    <p>Schedule movies across your theatres</p>
                </div>
                <FaCalendarAlt className="show-heading-icon" />
            </div>

            <div className="show-form-card">
                <div className="show-form-title">
                    <FaPlus />
                    <h3>Add New Show</h3>
                </div>

                {loading ? (
                    <p className="show-loading">Loading movies, theatres and screens...</p>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <label>Select Movie</label>
                        <div className="show-input">
                            <FaFilm />
                            <select
                                value={movieId}
                                onChange={e => setMovieId(e.target.value)}
                            >
                                <option value="">Select Movie</option>
                                {movies.filter(movie => movie.status !== "inactive").map(movie => (
                                    <option
                                        key={movie.movie_id}
                                        value={movie.movie_id}
                                    >
                                        {movie.movie_title}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <label>Select Theatre</label>
                        <div className="show-input">
                            <FaBuilding />
                            <select
                                value={theatreId}
                                onChange={handleTheatreChange}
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

                        <label>Select Screen</label>
                        <div className="show-input">
                            <FaDesktop />
                            <select
                                value={screenId}
                                onChange={e => setScreenId(e.target.value)}
                                disabled={!theatreId}
                            >
                                <option value="">Select Screen</option>
                                {filteredScreens.map(screen => (
                                    <option
                                        key={screen.screen_id}
                                        value={screen.screen_id}
                                    >
                                        {screen.screen_name} ({screen.total_seats} seats)
                                    </option>
                                ))}
                            </select>
                        </div>

                        {theatreId && filteredScreens.length === 0 && (
                            <p className="show-warning">
                                No screens available for this theatre.
                            </p>
                        )}

                        <div className="show-form-grid">
                            <div>
                                <label>Show Date</label>
                                <div className="show-input">
                                    <FaCalendarAlt />
                                    <input
                                        type="date"
                                        value={showDate}
                                        onChange={e => setShowDate(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div>
                                <label>Show Time</label>
                                <div className="show-input">
                                    <FaClock />
                                    <input
                                        type="time"
                                        value={showTime}
                                        onChange={e => setShowTime(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        <label>Ticket Price (₹)</label>
                        <div className="show-input">
                            <FaTicketAlt />
                            <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                placeholder="Enter ticket price"
                                value={ticketPrice}
                                onChange={e => setTicketPrice(e.target.value)}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={saving || movies.filter(movie => movie.status !== "inactive").length === 0 ||
                                theatres.length === 0 || screens.length === 0}
                        >
                            <FaPlus />
                            {saving ? "Adding Show..." : "Add Show"}
                        </button>
                    </form>
                )}
            </div>

            <style>{`
                .add-show-page {
                    min-height: 100vh;
                    padding: 30px;
                    background: #141414;
                    color: white;
                }

                .show-heading {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 30px;
                }

                .show-heading h2 {
                    font-size: 27px;
                    font-weight: 700;
                }

                .show-heading p {
                    color: #a8a8b8;
                }

                .show-heading-icon {
                    color: #f04464;
                    font-size: 38px;
                }

                .show-form-card {
                    max-width: 750px;
                    padding: 30px;
                    background: #1c1c27;
                    border: 1px solid #30303d;
                    border-radius: 12px;
                }

                .show-form-title {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    color: #f04464;
                    margin-bottom: 25px;
                }

                .show-form-title h3 {
                    color: white;
                    font-size: 21px;
                    margin: 0;
                }

                .show-form-card label {
                    display: block;
                    margin: 18px 0 9px;
                    font-weight: 600;
                }

                .show-input {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 0 14px;
                    background: #252632;
                    border: 1px solid #383846;
                    border-radius: 7px;
                }

                .show-input svg {
                    color: #f04464;
                    flex-shrink: 0;
                }

                .show-input input,
                .show-input select {
                    width: 100%;
                    padding: 14px 0;
                    background: transparent;
                    border: none;
                    outline: none;
                    color: white;
                    font-size: 15px;
                }

                .show-input select option {
                    background: #252632;
                    color: white;
                }

                .show-input input::-webkit-calendar-picker-indicator {
                    cursor: pointer;
                    filter: invert(1);
                }

                .show-form-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 18px;
                }

                .show-warning {
                    color: #f59e0b;
                    font-size: 13px;
                    margin-top: 8px;
                }

                .show-loading {
                    text-align: center;
                    color: #a8a8b8;
                    padding: 30px;
                }

                .show-form-card form > button {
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

                .show-form-card form > button:hover {
                    background: #d93455;
                }

                .show-form-card form > button:disabled {
                    opacity: .6;
                    cursor: not-allowed;
                }

                @media(max-width: 576px) {
                    .add-show-page {
                        padding: 20px 14px;
                    }

                    .show-form-card {
                        padding: 20px;
                    }

                    .show-heading h2 {
                        font-size: 22px;
                    }

                    .show-form-grid {
                        grid-template-columns: 1fr;
                        gap: 0;
                    }
                }
            `}</style>
        </div>
    );
}

export default AdminAddShow;
