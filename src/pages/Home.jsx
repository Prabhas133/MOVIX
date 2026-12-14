
import { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import MovieCard from "../components/MovieCard";
import TrendingMovies from "../components/TrendingMovies.jsx";

const API_URL = "https://movix-backend.duckdns.org";

function Home() {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedGenre, setSelectedGenre] = useState("All");
    const [selectedLanguage, setSelectedLanguage] = useState("All");
    const [selectedStatus, setSelectedStatus] = useState("all");

    // GET LOGIN ROLE
    const isAdmin = Boolean(localStorage.getItem("admin"));
    const isUser = Boolean(localStorage.getItem("user"));

    // FETCH MOVIES - SAME API FOR ADMIN AND USER
    const fetchMovies = async () => {
        try {
            setLoading(true);

            const role = isAdmin ? "admin" : "user";

            const url = role === "admin"
                ? "https://movix-backend.duckdns.org/user/movies"
                : "https://movix-backend.duckdns.org/user/movies";

            const response = await axios.get(url, {
                withCredentials: true
            });

            console.log("Movies API Response:", response.data);

            if (response.data.status === "success") {

                const formattedMovies = (
                    response.data.movies || []
                )
                    .filter(movie =>
                        ["now_showing", "upcoming"].includes(movie.status)
                    )
                    .map(movie => ({
                        ...movie,
                        id: movie.movie_id,
                        title: movie.movie_title,
                        rating: movie.rating ?? 0
                    }));

                setMovies(formattedMovies);

            } else {
                toast.error(
                    response.data.message || "Unable to fetch movies"
                );
            }

        } catch (error) {
            console.error("Fetch movies error:", error);

            toast.error(
                error.response?.data?.message ||
                "Failed to load movies"
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMovies();
    }, []);

    // STATUS FILTER OPTIONS
    const statusOptions = [
        { label: "All Movies", value: "all" },
        { label: "Now Showing", value: "now_showing" },
        { label: "Upcoming", value: "upcoming" }
    ];

    // UNIQUE GENRES
    const genres = useMemo(() => [
        "All",
        ...new Set(
            movies.map(movie => movie.genre).filter(Boolean)
        )
    ], [movies]);

    // UNIQUE LANGUAGES
    const languages = useMemo(() => [
        "All",
        ...new Set(
            movies.map(movie => movie.language).filter(Boolean)
        )
    ], [movies]);

    // SEARCH AND FILTER
    const filteredMovies = movies.filter(movie => {

        const matchesSearch = (movie.title || "")
            .toLowerCase()
            .includes(searchTerm.trim().toLowerCase());

        const matchesGenre =
            selectedGenre === "All" ||
            movie.genre === selectedGenre;

        const matchesLanguage =
            selectedLanguage === "All" ||
            movie.language === selectedLanguage;

        const matchesStatus =
            selectedStatus === "all" ||
            movie.status === selectedStatus;

        return (
            matchesSearch &&
            matchesGenre &&
            matchesLanguage &&
            matchesStatus
        );
    });

    // TRENDING MOVIES
    const nowShowingMovies = movies.filter(
        movie => movie.status === "now_showing"
    );

    // RESET FILTERS
    const resetFilters = () => {
        setSearchTerm("");
        setSelectedGenre("All");
        setSelectedLanguage("All");
        setSelectedStatus("all");
    };

    return (
        <>
            <ToastContainer
                position="top-right"
                autoClose={2500}
                theme="dark"
            />

            {/* TRENDING MOVIES */}
            {!loading && nowShowingMovies.length > 0 && (
                <TrendingMovies movies={nowShowingMovies} />
            )}

            {/* MOVIES SECTION */}
            <section className="container py-5" id="movies">

                <div className="mb-4">
                    <p className="movix-tagline mb-2">
                        NOW SHOWING
                    </p>

                    <h2 className="fw-bold">
                        Popular Movies
                    </h2>

                    <p className="text-secondary mb-0">
                        Discover your next favourite movie.
                    </p>
                </div>

                {/* SEARCH AND FILTERS */}
                <div className="movix-filter-panel mb-4">
                    <div className="row g-3 align-items-end">

                        {/* SEARCH */}
                        <div className="col-12 col-md-6 col-lg-3">
                            <label className="form-label movix-filter-label">
                                Search Movie
                            </label>

                            <input
                                type="search"
                                className="form-control movix-filter-control"
                                placeholder="Search by movie title..."
                                value={searchTerm}
                                onChange={e =>
                                    setSearchTerm(e.target.value)
                                }
                            />
                        </div>

                        {/* STATUS */}
                        <div className="col-12 col-sm-6 col-lg-3">
                            <label className="form-label movix-filter-label">
                                Movie Status
                            </label>

                            <select
                                className="form-select movix-filter-control"
                                value={selectedStatus}
                                onChange={e =>
                                    setSelectedStatus(e.target.value)
                                }
                            >
                                {statusOptions.map(option => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* GENRE */}
                        <div className="col-12 col-sm-6 col-lg-2">
                            <label className="form-label movix-filter-label">
                                Genre
                            </label>

                            <select
                                className="form-select movix-filter-control"
                                value={selectedGenre}
                                onChange={e =>
                                    setSelectedGenre(e.target.value)
                                }
                            >
                                {genres.map(genre => (
                                    <option key={genre} value={genre}>
                                        {genre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* LANGUAGE */}
                        <div className="col-12 col-sm-6 col-lg-2">
                            <label className="form-label movix-filter-label">
                                Language
                            </label>

                            <select
                                className="form-select movix-filter-control"
                                value={selectedLanguage}
                                onChange={e =>
                                    setSelectedLanguage(e.target.value)
                                }
                            >
                                {languages.map(language => (
                                    <option key={language} value={language}>
                                        {language}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* RESET */}
                        <div className="col-12 col-sm-6 col-lg-2">
                            <button
                                type="button"
                                className="btn movix-reset-btn w-100"
                                onClick={resetFilters}
                            >
                                Reset Filters
                            </button>
                        </div>

                    </div>
                </div>

                {/* RESULTS COUNT */}
                <p className="text-secondary mb-3">
                    Showing <strong>{filteredMovies.length}</strong> of{" "}
                    <strong>{movies.length}</strong> movies
                </p>

                {/* LOADING */}
                {loading ? (

                    <div className="text-center py-5">
                        <div
                            className="spinner-border"
                            style={{ color: "#f04464" }}
                        />

                        <p className="text-secondary mt-3">
                            Loading movies...
                        </p>
                    </div>

                ) : (

                    /* MOVIE CARDS */
                    <div className="row g-4">

                        {filteredMovies.length > 0 ? (

                            filteredMovies.map(movie => (
                                <MovieCard
                                    key={movie.id}
                                    movie={movie}
                                    canBook={!isAdmin}
                                />
                            ))

                        ) : (

                            <div className="col-12 text-center py-5">
                                <h4>No movies found</h4>

                                <p className="text-secondary">
                                    Try another title or change your filters.
                                </p>

                                <button
                                    type="button"
                                    className="btn movix-btn"
                                    onClick={resetFilters}
                                >
                                    Show All Movies
                                </button>
                            </div>

                        )}

                    </div>
                )}

            </section>
        </>
    );
}

export default Home;
