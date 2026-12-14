import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaUpload, FaFilm } from "react-icons/fa";

const AdminAddMovie = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        movie_title: "",
        description: "",
        genre: "",
        language: "",
        duration: "",
        release_date: "",
        status: "upcoming"
    });

    const [poster, setPoster] = useState(null);
    const [preview, setPreview] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handlePoster = (e) => {
        const file = e.target.files[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Only JPG, PNG and WEBP images are allowed");
            e.target.value = "";
            return;
        }

        setPoster(file);
        setPreview(URL.createObjectURL(file));
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");
        setSuccess("");

        try {
            const data = new FormData();

            Object.entries(formData).forEach(([key, value]) => {
                data.append(key, value);
            });

            if (poster) {
                data.append("poster", poster);
            }

            const response = await axios.post(
                "https://movix-backend.duckdns.org/admin/movies/add",
                data,
                {
                    withCredentials: true
                }
            );

            if (response.data.status === "success") {
                setSuccess(response.data.message);

                setTimeout(() => {
                    navigate("/admin/movies");
                }, 1200);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to add movie"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-add-movie">
            <style>{`
                .admin-add-movie {
                    min-height: 100vh;
                    padding: 25px;
                    background: #141414;
                    color: white;
                }

                .add-movie-card {
                    max-width: 950px;
                    margin: 25px auto;
                    padding: 30px;
                    background: #1c1c27;
                    border: 1px solid #30303d;
                    border-radius: 14px;
                }

                .movie-label {
                    display: block;
                    color: #ddd;
                    margin-bottom: 8px;
                    font-weight: 500;
                }

                .movie-input {
                    width: 100%;
                    padding: 12px 14px;
                    background: #252632;
                    border: 1px solid #414252;
                    border-radius: 8px;
                    color: white;
                    outline: none;
                }

                .movie-input:focus {
                    border-color: #f04464;
                }

                .movie-input option {
                    background: #252632;
                }

                .movie-input::placeholder {
                    color: #999;
                }

                .poster-preview {
                    width: 180px;
                    height: 250px;
                    object-fit: cover;
                    border-radius: 10px;
                    border: 1px solid #414252;
                }

                .movie-submit-btn {
                    background: #f04464;
                    color: white;
                    border: none;
                    padding: 12px 25px;
                    border-radius: 8px;
                }

                .movie-submit-btn:hover {
                    background: #d93455;
                }

                .movie-submit-btn:disabled {
                    opacity: .6;
                    cursor: not-allowed;
                }

                .movie-back-btn {
                    background: #252632;
                    color: white;
                    border: 1px solid #414252;
                    padding: 10px 16px;
                    border-radius: 8px;
                }

                @media(max-width: 576px) {
                    .admin-add-movie {
                        padding: 12px;
                    }

                    .add-movie-card {
                        padding: 18px;
                        margin: 15px auto;
                    }

                    .movie-header {
                        align-items: flex-start !important;
                        flex-direction: column;
                    }
                }
            `}</style>

            <div className="d-flex justify-content-between align-items-center movie-header">
                <div>
                    <h3 className="fw-bold">
                        <FaFilm color="#f04464" className="me-2" />
                        Add New Movie
                    </h3>
                    <p className="text-secondary">
                        Enter movie information below.
                    </p>
                </div>

                <button
                    className="movie-back-btn"
                    onClick={() => navigate("/admin/dashboard")}
                >
                    <FaArrowLeft className="me-2" />
                    Back to Dashboard
                </button>
            </div>

            <div className="add-movie-card">

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="alert alert-success">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="row g-4">

                        <div className="col-12">
                            <label className="movie-label">Movie Title *</label>
                            <input
                                type="text"
                                name="movie_title"
                                className="movie-input"
                                placeholder="Enter movie title"
                                value={formData.movie_title}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="col-12">
                            <label className="movie-label">Description</label>
                            <textarea
                                name="description"
                                className="movie-input"
                                rows="4"
                                placeholder="Enter movie description"
                                value={formData.description}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="col-md-6">
                            <label className="movie-label">Genre *</label>
                            <select
                                name="genre"
                                className="movie-input"
                                value={formData.genre}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select Genre</option>
                                <option value="Action">Action</option>
                                <option value="Comedy">Comedy</option>
                                <option value="Drama">Drama</option>
                                <option value="Romance">Romance</option>
                                <option value="Thriller">Thriller</option>
                                <option value="Horror">Horror</option>
                                <option value="Sci-Fi">Sci-Fi</option>
                                <option value="Adventure">Adventure</option>
                                <option value="Animation">Animation</option>
                            </select>
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Movie Rating (out of 10)</label>

                            <input
                                type="number"
                                name="rating"
                                className="form-control"
                                min="0"
                                max="10"
                                step="0.1"
                                placeholder="Enter rating (e.g. 8.5)"
                                value={formData.rating}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="col-md-6">
                            <label className="movie-label">Language *</label>
                            <select
                                name="language"
                                className="movie-input"
                                value={formData.language}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select Language</option>
                                <option value="Telugu">Telugu</option>
                                <option value="English">English</option>
                                <option value="Hindi">Hindi</option>
                                <option value="Tamil">Tamil</option>
                                <option value="Malayalam">Malayalam</option>
                                <option value="Kannada">Kannada</option>
                            </select>
                        </div>

                        <div className="col-md-6">
                            <label className="movie-label">
                                Duration (minutes) *
                            </label>
                            <input
                                type="number"
                                name="duration"
                                className="movie-input"
                                placeholder="Example: 150"
                                min="1"
                                value={formData.duration}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="col-md-6">
                            <label className="movie-label">
                                Release Date *
                            </label>
                            <input
                                type="date"
                                name="release_date"
                                className="movie-input"
                                value={formData.release_date}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="col-md-6">
                            <label className="movie-label">Movie Status *</label>
                            <select
                                name="status"
                                className="movie-input"
                                value={formData.status}
                                onChange={handleChange}
                            >
                                <option value="upcoming">Upcoming</option>
                                <option value="now_showing">Now Showing</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>

                        <div className="col-md-6">
                            <label className="movie-label">Movie Poster</label>
                            <input
                                type="file"
                                className="movie-input"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={handlePoster}
                            />
                        </div>

                        {preview && (
                            <div className="col-12">
                                <label className="movie-label">
                                    Poster Preview
                                </label>
                                <img
                                    src={preview}
                                    alt="Movie poster"
                                    className="poster-preview"
                                />
                            </div>
                        )}

                        <div className="col-12 d-flex flex-wrap gap-3">
                            <button
                                type="submit"
                                className="movie-submit-btn"
                                disabled={loading}
                            >
                                <FaUpload className="me-2" />
                                {loading ? "Adding Movie..." : "Add Movie"}
                            </button>

                            <button
                                type="button"
                                className="movie-back-btn"
                                onClick={() => navigate("/admin/dashboard")}
                            >
                                Cancel
                            </button>
                        </div>

                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdminAddMovie;
