
import { useNavigate } from "react-router-dom";

function MovieCard({ movie, canBook = true }) {
    const navigate = useNavigate();

    const isNowShowing =
        movie.status?.trim().toLowerCase() === "now_showing";

    const posterUrl = movie.poster
        ? `https://movix-backend.duckdns.org/static/uploads/${encodeURIComponent(movie.poster)}`
        : "";

    return (
        <div className="col-6 col-md-4 col-lg-3 mb-4">
            <div className="movie-card h-100">

                <img
                    src={posterUrl}
                    alt={movie.title}
                    className="movie-poster"
                />

                <div className="p-3">
                    <h5 className="movie-title">{movie.title}</h5>

                    <p className="movie-genre">
                        {movie.genre} | {movie.language}
                    </p>

                    <span className={`badge mb-2 ${
                        isNowShowing
                            ? "bg-success"
                            : "bg-warning text-dark"
                    }`}>
                        {isNowShowing ? "Now Showing" : "Upcoming"}
                    </span>

                    {canBook && isNowShowing && (
                        <button
                            className="btn movix-btn w-100"
                            onClick={() =>
                                navigate(`/movie/${movie.id}`, {
                                    state: { movie }
                                })
                            }
                        >
                            Book Tickets
                        </button>
                    )}

                    {canBook && !isNowShowing && (
                        <button
                            className="btn btn-secondary w-100"
                            disabled
                        >
                            Coming Soon
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default MovieCard;
