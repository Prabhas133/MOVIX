
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_URL = "https://movix-backend.duckdns.org";

function MovieDetails() {
    const params = useParams();
    const location = useLocation();
    const navigate = useNavigate();

    const movie_id =
        params.movie_id ||
        params.id ||
        params.movieId ||
        location.state?.movie?.movie_id ||
        location.state?.movie?.id;

    const [movie, setMovie] = useState(
        location.state?.movie
            ? {
                ...location.state.movie,
                movie_id:
                    location.state.movie.movie_id ||
                    location.state.movie.id,
                rating: location.state.movie.rating ?? 0
            }
            : null
    );

    const [shows, setShows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState("");

    // FETCH MOVIE DETAILS AND SHOWS
    const fetchMovieShows = async () => {
        if (!movie_id) {
            toast.error("Movie ID is missing. Please select a movie again.");
            setLoading(false);
            return;
        }

        try {
            setLoading(true);

            // FETCH MOVIE DETAILS
            const movieResponse = await axios.get(
                `${API_URL}/user/movies`
            );

            const foundMovie = movieResponse.data.movies?.find(
                item => String(item.movie_id) === String(movie_id)
            );

            if (!foundMovie) {
                toast.error("Movie not found");
                setMovie(null);
                setShows([]);
                return;
            }

            const movieData = {
                ...foundMovie,
                id: foundMovie.movie_id,
                movie_id: foundMovie.movie_id,
                title: foundMovie.movie_title,
                rating: foundMovie.rating ?? 0
            };

            setMovie(movieData);

            // FETCH SCHEDULED SHOWS
            const response = await axios.get(
                `${API_URL}/user/movies/${movie_id}/shows`
            );

            if (response.data.status === "success") {
                setShows(response.data.shows || []);
            } else {
                setShows([]);
                toast.error("Unable to fetch show details");
            }

        } catch (error) {
            console.error("Movie details error:", error);
            console.error("API response:", error.response?.data);

            setShows([]);

            toast.error(
                error.response?.data?.message ||
                "Unable to load movie details"
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMovieShows();
    }, [movie_id]);

    // GET UNIQUE SHOW DATES
    const availableDates = [
        ...new Set(shows.map(show => show.show_date))
    ];

    // SET DEFAULT DATE
    useEffect(() => {
        if (availableDates.length > 0) {
            if (
                !selectedDate ||
                !availableDates.includes(selectedDate)
            ) {
                setSelectedDate(availableDates[0]);
            }
        } else {
            setSelectedDate("");
        }
    }, [shows]);

    // FILTER SHOWS BY DATE
    const filteredShows = shows.filter(
        show => show.show_date === selectedDate
    );

    // GROUP SHOWS BY THEATRE
    const groupedTheatres = filteredShows.reduce((groups, show) => {
        if (!groups[show.theatre_id]) {
            groups[show.theatre_id] = {
                theatre_id: show.theatre_id,
                theatre_name: show.theatre_name,
                theatre_address: show.theatre_address,
                shows: []
            };
        }

        groups[show.theatre_id].shows.push(show);

        return groups;
    }, {});

    // SELECT SHOW AND CONTINUE TO SEAT SELECTION
    const handleSelectShow = (show) => {

        if (!show.show_id) {
            toast.error("Show ID is missing");
            return;
        }

        navigate("/select-seats", {
            state: {
                movie: movie,
                show: show
            }
        });
    };

    if (loading) {
        return (
            <div className="text-center py-5 text-white">
                <div
                    className="spinner-border"
                    style={{ color: "#f04464" }}
                />
                <p className="mt-3">
                    Loading movie details...
                </p>
                <ToastContainer theme="dark" />
            </div>
        );
    }

    if (!movie) {
        return (
            <div className="container text-center text-white py-5">
                <ToastContainer theme="dark" />

                <h3>Movie not found</h3>

                <button
                    className="btn movix-btn mt-3"
                    onClick={() => navigate("/")}
                >
                    Back to Movies
                </button>
            </div>
        );
    }

    const posterUrl = movie.poster
        ? `${API_URL}/static/uploads/${encodeURIComponent(movie.poster)}`
        : "";

    return (
        <div className="container py-4 text-white">

            <ToastContainer theme="dark" />

            {/* BACK BUTTON */}
            <button
                className="btn btn-outline-light mb-4"
                onClick={() => navigate("/")}
            >
                ← Back to Movies
            </button>

            {/* MOVIE DETAILS */}
            <div className="row g-4 mb-5">

                <div className="col-12 col-md-4 col-lg-3">
                    <img
                        src={posterUrl}
                        alt={movie.movie_title || movie.title}
                        className="img-fluid rounded-3 w-100"
                        onError={(e) => {
                            e.currentTarget.style.display = "none";
                        }}
                    />
                </div>

                <div className="col-12 col-md-8 col-lg-9">

                    <p
                        style={{
                            color: "#f04464",
                            letterSpacing: "4px",
                            fontWeight: "bold"
                        }}
                    >
                        MOVIX PRESENTS
                    </p>

                    <h1 className="fw-bold">
                        {movie.movie_title || movie.title}
                    </h1>

                    <p className="text-secondary fs-5">
                        {movie.genre}
                    </p>

                    <p className="fs-5">
                        {movie.description}
                    </p>

                    <div className="d-flex flex-wrap gap-4 mt-4">

                        <span style={{ color: "#ffc107" }}>
                            ★ {Number(movie.rating ?? 0).toFixed(1)}/10
                        </span>

                        <span>{movie.language}</span>

                        <span>
                            {movie.duration} minutes
                        </span>

                    </div>

                </div>
            </div>

            <hr className="border-secondary" />

            {/* THEATRE SELECTION */}
            <section className="mt-5">

                <p
                    style={{
                        color: "#f04464",
                        letterSpacing: "4px",
                        fontWeight: "bold"
                    }}
                >
                    CHOOSE YOUR EXPERIENCE
                </p>

                <h2 className="fw-bold mb-4">
                    Select a Theatre
                </h2>

                {/* DATE SELECTION */}
                {availableDates.length > 0 && (
                    <div className="d-flex flex-wrap gap-2 mb-4">

                        {availableDates.map(date => (
                            <button
                                key={date}
                                className={`btn ${
                                    selectedDate === date
                                        ? "movix-btn"
                                        : "btn-outline-light"
                                }`}
                                onClick={() => setSelectedDate(date)}
                            >
                                {new Date(
                                    date + "T00:00:00"
                                ).toLocaleDateString("en-IN", {
                                    day: "numeric",
                                    month: "short",
                                    weekday: "short"
                                })}
                            </button>
                        ))}

                    </div>
                )}

                {/* NO SHOWS */}
                {shows.length === 0 ? (

                    <div className="text-center py-5">
                        <h4>No Shows Available</h4>

                        <p className="text-secondary">
                            No theatres or showtimes have been added by Admin yet.
                        </p>
                    </div>

                ) : Object.keys(groupedTheatres).length === 0 ? (

                    <div className="text-center py-5">
                        <h4>No Shows on This Date</h4>
                    </div>

                ) : (

                    Object.values(groupedTheatres).map(theatre => (

                        <div
                            key={theatre.theatre_id}
                            className="card mb-4"
                            style={{
                                background: "#1c1c27",
                                border: "1px solid #34343f",
                                color: "white",
                                borderRadius: "15px"
                            }}
                        >

                            <div className="card-body p-4">

                                {/* THEATRE INFORMATION */}
                                <div className="d-flex align-items-center gap-3 mb-3">

                                    <div
                                        className="rounded-3 p-3"
                                        style={{
                                            background: "#30202f"
                                        }}
                                    >
                                        🎬
                                    </div>

                                    <div>
                                        <h4 className="fw-bold mb-1">
                                            {theatre.theatre_name}
                                        </h4>

                                        <p className="text-secondary mb-0">
                                            {theatre.theatre_address}
                                        </p>
                                    </div>

                                </div>

                                <hr className="border-secondary" />

                                <h5 className="mb-3">
                                    Available Showtimes
                                </h5>

                                {/* SHOWTIME BUTTONS */}
                                <div className="d-flex flex-wrap gap-3">

                                    {theatre.shows.map(show => (

                                        <button
                                            key={show.show_id}
                                            className="btn btn-outline-success"
                                            onClick={() =>
                                                handleSelectShow(show)
                                            }
                                            style={{
                                                minWidth: "135px",
                                                padding: "12px"
                                            }}
                                        >
                                            <strong>
                                                {show.show_time}
                                            </strong>

                                            <div className="small mt-1">
                                                {show.screen_name}
                                            </div>

                                            <div className="small mt-1">
                                                ₹{Number(show.ticket_price).toFixed(2)}
                                            </div>

                                        </button>

                                    ))}

                                </div>

                                <p className="text-secondary mt-3 mb-0">
                                    Select a showtime to book your seats.
                                </p>

                            </div>
                        </div>

                    ))
                )}

            </section>
        </div>
    );
}

export default MovieDetails;
