
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaPlus, FaSearch, FaEdit, FaTrash, FaFilm, FaTimes } from "react-icons/fa";

const AdminMovies = () => {
  const navigate = useNavigate();

  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        "https://movix-backend.duckdns.org/admin/movies",
        { withCredentials: true }
      );

      if (response.data.status === "success") {
        setMovies(response.data.movies || []);
      } else {
        setError(response.data.message || "Unable to fetch movies");
      }
    } catch (err) {
      console.error("Fetch movies error:", err);
      setError(err.response?.data?.message || "Failed to load movies");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  const filteredMovies = movies.filter((movie) => {
    const matchesSearch = movie.movie_title
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || movie.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleDelete = async () => {
    if (deleteId === null || deleting) return;

    try {
      setDeleting(true);
      setError("");

      const response = await axios.delete(
        `https://movix-backend.duckdns.org/admin/movies/delete/${deleteId}`,
        { withCredentials: true }
      );

      if (response.data.status === "success") {
        setMovies((prev) =>
          prev.filter(
            (movie) => String(movie.movie_id) !== String(deleteId)
          )
        );

        setDeleteId(null);
      } else {
        setError(response.data.message || "Unable to delete movie");
      }
    } catch (err) {
      console.error("Delete movie error:", err);
      setError(
        err.response?.data?.message || "Failed to delete movie"
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="admin-movies-page">
      <style>{`
        .admin-movies-page {
          min-height: 100vh;
          padding: 30px;
          background: #141414;
          color: #fff;
        }

        .movies-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 30px;
        }

        .movies-header h2 {
          font-size: 26px;
          font-weight: 700;
          margin-bottom: 6px;
        }

        .movies-header p {
          color: #a8a8b8;
          margin: 0;
        }

        .add-movie-btn {
          background: #f04464;
          color: #fff;
          border: none;
          padding: 11px 18px;
          border-radius: 7px;
          display: flex;
          align-items: center;
          gap: 9px;
          font-weight: 600;
          cursor: pointer;
        }

        .add-movie-btn:hover {
          background: #d93455;
        }

        .movies-toolbar {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 25px;
        }

        .movie-search {
          display: flex;
          align-items: center;
          gap: 10px;
          background: #252632;
          border: 1px solid #383944;
          border-radius: 7px;
          padding: 0 14px;
          width: 350px;
        }

        .movie-search input {
          width: 100%;
          background: transparent;
          color: white;
          border: none;
          outline: none;
          padding: 11px 0;
        }

        .movie-search input::placeholder {
          color: #a8a8b8;
        }

        .movies-toolbar select {
          background: #252632;
          color: white;
          border: 1px solid #383944;
          border-radius: 7px;
          padding: 10px 14px;
          outline: none;
        }

        .movies-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 22px;
        }

        .movie-admin-card {
          background: #1c1c27;
          border: 1px solid #30303b;
          border-radius: 10px;
          overflow: hidden;
          transition: transform 0.2s;
        }

        .movie-admin-card:hover {
          transform: translateY(-4px);
        }

        .movie-poster {
          height: 270px;
          position: relative;
          background: #252632;
        }

        .movie-poster img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .no-poster {
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          color: #a8a8b8;
        }

        .movie-status {
          position: absolute;
          top: 12px;
          right: 12px;
          padding: 6px 10px;
          border-radius: 5px;
          font-size: 11px;
          font-weight: 700;
          text-transform: capitalize;
          background: #444;
        }

        .movie-status.now_showing {
          background: #167c4a;
        }

        .movie-status.upcoming {
          background: #a36b18;
        }

        .movie-status.inactive {
          background: #555;
        }

        .movie-card-content {
          padding: 16px;
        }

        .movie-card-content h5 {
          font-size: 17px;
          font-weight: 700;
          margin-bottom: 8px;
        }

        .movie-card-content p {
          color: #a8a8b8;
          font-size: 13px;
          margin-bottom: 14px;
        }

        .movie-details {
          display: flex;
          justify-content: space-between;
          gap: 8px;
          color: #a8a8b8;
          font-size: 12px;
          margin-bottom: 17px;
        }

        .movie-actions {
          display: flex;
          gap: 9px;
        }

        .movie-actions button {
          flex: 1;
          padding: 8px 5px;
          border: none;
          border-radius: 5px;
          color: white;
          font-size: 13px;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 6px;
          cursor: pointer;
        }

        .edit-movie-btn {
          background: #343b52;
        }

        .delete-movie-btn {
          background: #8e293b;
        }

        .delete-movie-btn:hover {
          background: #b52e45;
        }

        .movies-message,
        .movies-empty {
          text-align: center;
          padding: 55px 20px;
          color: #a8a8b8;
        }

        .movies-message button {
          margin-left: 12px;
          background: #f04464;
          border: none;
          color: white;
          padding: 7px 14px;
          border-radius: 5px;
        }

        .movies-empty h4 {
          color: white;
          margin-top: 15px;
        }

        .movies-footer {
          color: #a8a8b8;
          font-size: 13px;
          margin-top: 25px;
        }

        .delete-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.78);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 9999;
          padding: 15px;
        }

        .delete-modal {
          width: 100%;
          max-width: 420px;
          background: #1c1c27;
          border: 1px solid #383944;
          border-radius: 12px;
          padding: 30px;
          text-align: center;
          position: relative;
        }

        .delete-modal-close {
          position: absolute;
          top: 12px;
          right: 14px;
          background: transparent;
          border: none;
          color: #a8a8b8;
          font-size: 18px;
          cursor: pointer;
        }

        .delete-modal-icon {
          color: #f04464;
          margin-bottom: 18px;
        }

        .delete-modal h4 {
          color: white;
          font-weight: 700;
        }

        .delete-modal p {
          color: #a8a8b8;
          margin: 15px 0 25px;
        }

        .delete-modal-actions {
          display: flex;
          justify-content: center;
          gap: 12px;
        }

        .cancel-delete-btn,
        .confirm-delete-btn {
          padding: 10px 18px;
          border: none;
          border-radius: 6px;
          color: white;
          cursor: pointer;
        }

        .cancel-delete-btn {
          background: #383944;
        }

        .confirm-delete-btn {
          background: #f04464;
        }

        .confirm-delete-btn:hover {
          background: #d93455;
        }

        .confirm-delete-btn:disabled,
        .cancel-delete-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @media (max-width: 1200px) {
          .movies-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 992px) {
          .movies-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 576px) {
          .admin-movies-page {
            padding: 18px 12px;
          }

          .movies-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .movies-header h2 {
            font-size: 22px;
          }

          .movies-toolbar {
            flex-direction: column;
          }

          .movie-search {
            width: 100%;
          }

          .movies-toolbar select {
            width: 100%;
          }

          .movies-grid {
            grid-template-columns: 1fr;
          }

          .movie-poster {
            height: 300px;
          }

          .delete-modal {
            padding: 25px 18px;
          }

          .delete-modal-actions button {
            flex: 1;
          }
        }
      `}</style>

      <div className="movies-header">
        <div>
          <h2>Movies Management</h2>
          <p>Manage all movies in your MOVIX platform</p>
        </div>

        <button
          className="add-movie-btn"
          onClick={() => navigate("/admin/add-movie")}
        >
          <FaPlus /> Add Movie
        </button>
      </div>

      <div className="movies-toolbar">
        <div className="movie-search">
          <FaSearch />
          <input
            type="text"
            placeholder="Search movies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Movies</option>
          <option value="now_showing">Now Showing</option>
          <option value="upcoming">Upcoming</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {error && (
        <div className="movies-message error">
          {error}
          <button onClick={fetchMovies}>Retry</button>
        </div>
      )}

      {loading ? (
        <div className="movies-message">Loading movies...</div>
      ) : filteredMovies.length === 0 ? (
        <div className="movies-empty">
          <FaFilm size={40} />
          <h4>No movies found</h4>
          <p>Try another search or add a new movie.</p>
        </div>
      ) : (
        <div className="movies-grid">
          {filteredMovies.map((movie) => (
            <div className="movie-admin-card" key={movie.movie_id}>
              <div className="movie-poster">
                {movie.poster_url ? (
                  <img
                    src={movie.poster_url}
                    alt={movie.movie_title}
                  />
                ) : (
                  <div className="no-poster">
                    <FaFilm size={35} />
                    <span>No Poster</span>
                  </div>
                )}

                <span className={`movie-status ${movie.status}`}>
                  {movie.status?.replace("_", " ")}
                </span>
              </div>

              <div className="movie-card-content">
                <h5>{movie.movie_title}</h5>
                <p>{movie.genre} · {movie.language}</p>

                <div className="movie-details">
                  <span>{movie.duration} mins</span>
                  <span>{movie.release_date}</span>
                </div>

                <div className="movie-actions">
                  <button
                    className="edit-movie-btn"
                    onClick={() =>
                      navigate(`/admin/edit-movie/${movie.movie_id}`)
                    }
                  >
                    <FaEdit /> Edit
                  </button>

                  <button
                    className="delete-movie-btn"
                    onClick={() => setDeleteId(movie.movie_id)}
                  >
                    <FaTrash /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="movies-footer">
        Showing {filteredMovies.length} of {movies.length} movies
      </div>

      {deleteId !== null && (
        <div
          className="delete-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleting) {
              setDeleteId(null);
            }
          }}
        >
          <div className="delete-modal">
            <button
              className="delete-modal-close"
              onClick={() => setDeleteId(null)}
              disabled={deleting}
            >
              <FaTimes />
            </button>

            <FaTrash className="delete-modal-icon" size={35} />

            <h4>Delete Movie?</h4>

            <p>
              Are you sure you want to delete this movie?
              This action cannot be undone.
            </p>

            <div className="delete-modal-actions">
              <button
                className="cancel-delete-btn"
                onClick={() => setDeleteId(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                className="confirm-delete-btn"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMovies;
