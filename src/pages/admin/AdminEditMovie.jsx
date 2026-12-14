
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft, FaSave, FaFilm, FaImage } from "react-icons/fa";

const AdminEditMovie = () => {
  const navigate = useNavigate();
  const { movie_id } = useParams();

  const [formData, setFormData] = useState({
    movie_title: "",
    description: "",
    genre: "",
    language: "",
    duration: "",
    release_date: "",
    status: "upcoming",
    rating: ""
  });

  const [currentPoster, setCurrentPoster] = useState("");
  const [poster, setPoster] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchMovie();
  }, [movie_id]);

  const fetchMovie = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        "https://movix-backend.duckdns.org/admin/movies",
        { withCredentials: true }
      );

      if (response.data.status === "success") {
        const movie = response.data.movies.find(
          (item) => String(item.movie_id) === String(movie_id)
        );

        if (!movie) {
          setError("Movie not found");
          return;
        }

        setFormData({
          movie_title: movie.movie_title || "",
          description: movie.description || "",
          genre: movie.genre || "",
          language: movie.language || "",
          duration: movie.duration || "",
          release_date: movie.release_date || "",
          status: movie.status || "upcoming",
          rating: movie.rating ?? 0
        });

        setCurrentPoster(movie.poster_url || "");
      } else {
        setError(response.data.message || "Unable to fetch movie");
      }
    } catch (err) {
      console.error("Fetch movie error:", err);
      setError(
        err.response?.data?.message || "Failed to load movie details"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePosterChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG or WEBP image");
      e.target.value = "";
      return;
    }

    setError("");
    setPoster(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const data = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      if (poster) {
        data.append("poster", poster);
      }

      const response = await axios.put(
        `https://movix-backend.duckdns.org/admin/movies/update/${movie_id}`,
        data,
        { withCredentials: true }
      );

      if (response.data.status === "success") {
        setSuccess("Movie updated successfully!");

        setTimeout(() => {
          navigate("/admin/movies");
        }, 1200);
      } else {
        setError(response.data.message || "Unable to update movie");
      }
    } catch (err) {
      console.error("Update movie error:", err);
      setError(
        err.response?.data?.message || "Failed to update movie"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="edit-movie-loading">
        <style>{`
          .edit-movie-loading {
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            background: #141414;
            color: white;
            font-size: 18px;
          }
        `}</style>
        Loading movie details...
      </div>
    );
  }

  if (error && !formData.movie_title) {
    return (
      <div className="edit-movie-loading">
        <style>{`
          .edit-movie-loading {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            gap: 15px;
            background: #141414;
            color: white;
          }
          .edit-movie-loading button {
            background: #f04464;
            color: white;
            border: none;
            padding: 9px 18px;
            border-radius: 6px;
          }
        `}</style>
        <p>{error}</p>
        <button onClick={() => navigate("/admin/movies")}>
          Back to Movies
        </button>
      </div>
    );
  }

  return (
    <div className="edit-movie-page">
      <style>{`
        .edit-movie-page {
          min-height: 100vh;
          background: #141414;
          color: #fff;
          padding: 30px;
        }

        .edit-movie-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 25px;
          gap: 15px;
        }

        .edit-movie-header h2 {
          font-size: 26px;
          font-weight: 700;
          margin-bottom: 5px;
        }

        .edit-movie-header p {
          color: #a8a8b8;
          margin: 0;
        }

        .back-movies-btn {
          background: #252632;
          color: white;
          border: 1px solid #383944;
          padding: 10px 16px;
          border-radius: 7px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .edit-movie-container {
          max-width: 1000px;
          margin: auto;
          background: #1c1c27;
          border: 1px solid #30303b;
          border-radius: 12px;
          padding: 28px;
        }

        .edit-movie-container h4 {
          margin-bottom: 25px;
          font-weight: 600;
        }

        .edit-movie-form {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
        }

        .edit-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .edit-field.full-width {
          grid-column: 1 / -1;
        }

        .edit-field label {
          color: #ddd;
          font-size: 14px;
          font-weight: 500;
        }

        .edit-field input,
        .edit-field select,
        .edit-field textarea {
          width: 100%;
          padding: 12px;
          background: #252632;
          color: white;
          border: 1px solid #383944;
          border-radius: 7px;
          outline: none;
        }

        .edit-field input:focus,
        .edit-field select:focus,
        .edit-field textarea:focus {
          border-color: #f04464;
        }

        .edit-field textarea {
          min-height: 110px;
          resize: vertical;
        }

        .edit-field input[type="file"] {
          padding: 9px;
        }

        .edit-field input[type="file"]::file-selector-button {
          background: #f04464;
          color: white;
          border: none;
          padding: 7px 12px;
          border-radius: 5px;
          margin-right: 12px;
          cursor: pointer;
        }

        .poster-preview {
          display: flex;
          gap: 20px;
          align-items: flex-start;
          flex-wrap: wrap;
        }

        .poster-preview img {
          width: 145px;
          height: 190px;
          object-fit: cover;
          border-radius: 8px;
          border: 1px solid #383944;
        }

        .poster-placeholder {
          width: 145px;
          height: 190px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 10px;
          background: #252632;
          border-radius: 8px;
          color: #a8a8b8;
        }

        .edit-message {
          grid-column: 1 / -1;
          padding: 11px;
          border-radius: 6px;
          font-size: 14px;
        }

        .edit-error {
          background: #64232d;
          color: #ffdce1;
        }

        .edit-success {
          background: #174b35;
          color: #c9ffe2;
        }

        .edit-form-actions {
          grid-column: 1 / -1;
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 10px;
        }

        .cancel-edit-btn,
        .save-edit-btn {
          padding: 11px 20px;
          border: none;
          border-radius: 7px;
          color: white;
          font-weight: 600;
        }

        .cancel-edit-btn {
          background: #383944;
        }

        .save-edit-btn {
          background: #f04464;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .save-edit-btn:hover {
          background: #d93455;
        }

        .save-edit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @media (max-width: 576px) {
          .edit-movie-page {
            padding: 18px 12px;
          }

          .edit-movie-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .edit-movie-header h2 {
            font-size: 22px;
          }

          .edit-movie-container {
            padding: 18px 14px;
          }

          .edit-movie-form {
            grid-template-columns: 1fr;
          }

          .edit-field.full-width,
          .edit-message,
          .edit-form-actions {
            grid-column: 1;
          }

          .edit-form-actions {
            flex-direction: column;
          }

          .edit-form-actions button {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>

      <div className="edit-movie-header">
        <div>
          <h2>Edit Movie</h2>
          <p>Update movie information in MOVIX</p>
        </div>

        <button
          className="back-movies-btn"
          onClick={() => navigate("/admin/movies")}
        >
          <FaArrowLeft /> Back to Movies
        </button>
      </div>

      <div className="edit-movie-container">
        <h4><FaFilm /> Movie Information</h4>

        <form className="edit-movie-form" onSubmit={handleSubmit}>
          <div className="edit-field">
            <label>Movie Title *</label>
            <input
              type="text"
              name="movie_title"
              value={formData.movie_title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="edit-field">
            <label>Genre *</label>
            <select
              name="genre"
              value={formData.genre}
              onChange={handleChange}
              required
            >
              <option value="">Select Genre</option>
              {["Action", "Comedy", "Drama", "Romance", "Thriller", "Horror", "Sci-Fi", "Adventure", "Animation"].map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="edit-field">
            <label>Movie Rating (0–10) *</label>

            <input
              type="number"
              name="rating"
              min="0"
              max="10"
              step="0.1"
              placeholder="Enter rating (e.g. 8.5)"
              value={formData.rating ?? ""}
              onChange={handleChange}
              required
            />
          </div>

          <div className="edit-field">
            <label>Language *</label>
            <select
              name="language"
              value={formData.language}
              onChange={handleChange}
              required
            >
              <option value="">Select Language</option>
              {["Telugu", "English", "Hindi", "Tamil", "Malayalam", "Kannada"].map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="edit-field">
            <label>Duration (Minutes) *</label>
            <input
              type="number"
              name="duration"
              min="1"
              value={formData.duration}
              onChange={handleChange}
              required
            />
          </div>

          <div className="edit-field">
            <label>Release Date *</label>
            <input
              type="date"
              name="release_date"
              value={formData.release_date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="edit-field">
            <label>Status *</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              required
            >
              <option value="now_showing">Now Showing</option>
              <option value="upcoming">Upcoming</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="edit-field full-width">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter movie description"
            />
          </div>

          <div className="edit-field full-width">
            <label><FaImage /> Movie Poster</label>

            <div className="poster-preview">
              {preview || currentPoster ? (
                <img
                  src={preview || currentPoster}
                  alt="Movie poster preview"
                />
              ) : (
                <div className="poster-placeholder">
                  <FaFilm size={35} />
                  <span>No Poster</span>
                </div>
              )}

              <div className="edit-field" style={{ flex: 1 }}>
                <label>Choose New Poster (Optional)</label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handlePosterChange}
                />
                <small style={{ color: "#a8a8b8" }}>
                  JPG, PNG or WEBP. Leave empty to keep the existing poster.
                </small>
              </div>
            </div>
          </div>

          {error && (
            <div className="edit-message edit-error">{error}</div>
          )}

          {success && (
            <div className="edit-message edit-success">{success}</div>
          )}

          <div className="edit-form-actions">
            <button
              type="button"
              className="cancel-edit-btn"
              onClick={() => navigate("/admin/movies")}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="save-edit-btn"
              disabled={saving}
            >
              <FaSave />
              {saving ? "Updating..." : "Update Movie"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminEditMovie;
