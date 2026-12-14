
import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaBuilding, FaMapMarkerAlt, FaEdit, FaTrash, FaPlus } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function AdminTheatres() {
    const navigate = useNavigate();

    const [theatres, setTheatres] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deleteId, setDeleteId] = useState(null);
    const [deleting, setDeleting] = useState(false);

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
            console.error("Fetch theatres error:", error.response?.data || error);
            toast.error(
                error.response?.data?.message || "Unable to fetch theatres"
            );
        } finally {
            setLoading(false);
        }
    };


    const handleDelete = async () => {
        if (!deleteId) return;

        try {
            setDeleting(true);

            const response = await axios.delete(
                `https://movix-backend.duckdns.org/admin/theatres/delete/${deleteId}`,
                { withCredentials: true }
            );

            if (response.data.status === "success") {
                setTheatres(prev =>
                    prev.filter(theatre => theatre.theatre_id !== deleteId)
                );

                toast.success("Theatre deleted successfully!");
                setDeleteId(null);
            }

        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to delete theatre"
            );
        } finally {
            setDeleting(false);
        }
    };


    return (
        <div className="admin-theatres-page">
            <ToastContainer theme="dark" position="top-right" />

            <div className="theatre-page-header">
                <div>
                    <h2>Theatre Management</h2>
                    <p>Manage all theatres registered in MOVIX</p>
                </div>

                <button
                    className="add-theatre-btn"
                    onClick={() => navigate("/admin/add-theatre")}
                >
                    <FaPlus /> Add Theatre
                </button>
            </div>

            <div className="theatre-count-card">
                <FaBuilding />
                <div>
                    <h3>{theatres.length}</h3>
                    <p>Total Theatres</p>
                </div>
            </div>

            <div className="theatre-table-card">
                <h4>All Theatres</h4>

                {loading ? (
                    <p className="theatre-message">Loading theatres...</p>
                ) : theatres.length === 0 ? (
                    <div className="theatre-empty">
                        <FaBuilding />
                        <h5>No Theatres Found</h5>
                        <p>Add your first theatre to get started.</p>
                        <button
                            className="add-theatre-btn"
                            onClick={() => navigate("/admin/add-theatre")}
                        >
                            Add Theatre
                        </button>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="theatre-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Theatre Name</th>
                                    <th>Address</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {theatres.map((theatre) => (
                                    <tr key={theatre.theatre_id}>
                                        <td>#{theatre.theatre_id}</td>
                                        <td>
                                            <div className="theatre-name">
                                                <FaBuilding />
                                                {theatre.theatre_name}
                                            </div>
                                        </td>
                                        <td>
                                            <div className="theatre-address">
                                                <FaMapMarkerAlt />
                                                {theatre.theatre_address}
                                            </div>
                                        </td>
                                        <td>
                                            <div className="theatre-actions">
                                                <button
                                                    className="edit-btn"
                                                    title="Edit Theatre"
                                                    onClick={() => navigate(
                                                        `/admin/edit-theatre/${theatre.theatre_id}`
                                                    )}
                                                >
                                                    <FaEdit />
                                                </button>

                                                <button
                                                    className="delete-btn"
                                                    title="Delete Theatre"
                                                    onClick={() => setDeleteId(theatre.theatre_id)}
                                                >
                                                    <FaTrash />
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

            {deleteId !== null && (
                <div className="delete-modal-overlay">
                    <div className="delete-modal">
                        <FaTrash className="delete-modal-icon" />

                        <h3>Delete Theatre?</h3>

                        <p>
                            Are you sure you want to delete this theatre?
                            This action cannot be undone.
                        </p>

                        <div className="delete-modal-actions">
                            <button
                                className="cancel-delete"
                                onClick={() => setDeleteId(null)}
                                disabled={deleting}
                            >
                                Cancel
                            </button>

                            <button
                                className="confirm-delete"
                                onClick={handleDelete}
                                disabled={deleting}
                            >
                                {deleting ? "Deleting..." : "Yes, Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <style>{`
                .admin-theatres-page {
                    min-height: 100vh;
                    background: #141414;
                    color: #fff;
                    padding: 30px;
                }

                .theatre-page-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 15px;
                    margin-bottom: 25px;
                }

                .theatre-page-header h2 {
                    font-size: 27px;
                    font-weight: 700;
                    margin-bottom: 7px;
                }

                .theatre-page-header p {
                    color: #a8a8b8;
                    margin: 0;
                }

                .add-theatre-btn {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 9px;
                    padding: 11px 17px;
                    border: none;
                    border-radius: 7px;
                    background: #f04464;
                    color: #fff;
                    font-weight: 600;
                    cursor: pointer;
                }

                .add-theatre-btn:hover {
                    background: #d93455;
                }

                .theatre-count-card {
                    display: flex;
                    align-items: center;
                    gap: 17px;
                    width: fit-content;
                    min-width: 210px;
                    background: #1c1c27;
                    border: 1px solid #30303d;
                    border-radius: 10px;
                    padding: 20px;
                    margin-bottom: 25px;
                }

                .theatre-count-card > svg {
                    font-size: 30px;
                    color: #f04464;
                }

                .theatre-count-card h3 {
                    margin: 0;
                    font-weight: 700;
                }

                .theatre-count-card p {
                    color: #a8a8b8;
                    margin: 3px 0 0;
                }

                .theatre-table-card {
                    background: #1c1c27;
                    border: 1px solid #30303d;
                    border-radius: 12px;
                    padding: 23px;
                }

                .theatre-table-card h4 {
                    font-size: 19px;
                    font-weight: 700;
                    margin-bottom: 22px;
                }

                .theatre-table {
                    width: 100%;
                    border-collapse: collapse;
                    min-width: 650px;
                }

                .theatre-table th {
                    background: #252632;
                    color: #a8a8b8;
                    padding: 15px;
                    text-align: left;
                    font-size: 14px;
                }

                .theatre-table td {
                    padding: 16px 15px;
                    border-bottom: 1px solid #30303d;
                    vertical-align: middle;
                }

                .theatre-name,
                .theatre-address {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }

                .theatre-name svg,
                .theatre-address svg {
                    color: #f04464;
                    flex-shrink: 0;
                }

                .theatre-actions {
                    display: flex;
                    gap: 10px;
                }

                .theatre-actions button {
                    width: 36px;
                    height: 36px;
                    border: none;
                    border-radius: 6px;
                    color: white;
                    cursor: pointer;
                }

                .edit-btn {
                    background: #2563eb;
                }

                .delete-btn {
                    background: #dc3545;
                }

                .theatre-message {
                    color: #a8a8b8;
                    text-align: center;
                    padding: 35px;
                }

                .theatre-empty {
                    text-align: center;
                    padding: 45px 15px;
                }

                .theatre-empty > svg {
                    font-size: 45px;
                    color: #f04464;
                    margin-bottom: 15px;
                }

                .theatre-empty p {
                    color: #a8a8b8;
                }

                .delete-modal-overlay {
                    position: fixed;
                    inset: 0;
                    z-index: 2000;
                    background: rgba(0, 0, 0, 0.75);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    padding: 15px;
                }

                .delete-modal {
                    width: 100%;
                    max-width: 420px;
                    background: #1c1c27;
                    border: 1px solid #30303d;
                    border-radius: 12px;
                    padding: 30px;
                    text-align: center;
                }

                .delete-modal-icon {
                    font-size: 38px;
                    color: #f04464;
                    margin-bottom: 18px;
                }

                .delete-modal h3 {
                    font-size: 22px;
                    margin-bottom: 12px;
                }

                .delete-modal p {
                    color: #a8a8b8;
                    line-height: 1.6;
                }

                .delete-modal-actions {
                    display: flex;
                    gap: 12px;
                    margin-top: 25px;
                }

                .delete-modal-actions button {
                    flex: 1;
                    padding: 11px;
                    border: none;
                    border-radius: 7px;
                    color: white;
                    font-weight: 600;
                    cursor: pointer;
                }

                .cancel-delete {
                    background: #343440;
                }

                .confirm-delete {
                    background: #dc3545;
                }

                .confirm-delete:hover {
                    background: #bb2d3b;
                }

                .delete-modal-actions button:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }
                @media (max-width: 576px) {
                    .admin-theatres-page {
                        padding: 20px 14px;
                    }

                    .theatre-page-header {
                        align-items: flex-start;
                        flex-direction: column;
                    }

                    .theatre-page-header h2 {
                        font-size: 22px;
                    }

                    .theatre-table-card {
                        padding: 15px;
                    }
                }
            `}</style>
        </div>
    );
}

export default AdminTheatres;
