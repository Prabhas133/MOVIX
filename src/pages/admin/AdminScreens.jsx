
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
    FaDesktop,
    FaBuilding,
    FaChair,
    FaPlus
} from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaEdit } from "react-icons/fa";
import { FaTrash } from "react-icons/fa";

function AdminScreens() {
    const navigate = useNavigate();

    const [screens, setScreens] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deleteId, setDeleteId] = useState(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        fetchScreens();
    }, []);

    const fetchScreens = async () => {
        try {
            setLoading(true);

            const response = await axios.get(
                "https://movix-backend.duckdns.org/admin/screens",
                { withCredentials: true }
            );

            if (response.data.status === "success") {
                setScreens(response.data.screens || []);
            }
        } catch (error) {
            console.error("Fetch screens error:", error.response?.data || error);
            toast.error(
                error.response?.data?.message || "Unable to fetch screens"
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
                `https://movix-backend.duckdns.org/admin/screens/delete/${deleteId}`,
                { withCredentials: true }
            );

            if (response.data.status === "success") {
                setScreens(prev =>
                    prev.filter(screen => screen.screen_id !== deleteId)
                );

                toast.success("Screen deleted successfully!");
                setDeleteId(null);
            }

        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to delete screen"
            );
        } finally {
            setDeleting(false);
        }
    };


    return (
        <div className="admin-screens-page">
            <ToastContainer theme="dark" position="top-right" />

            <div className="screens-header">
                <div>
                    <h2>Screen Management</h2>
                    <p>Manage screens across all theatres</p>
                </div>

                <button
                    className="add-screen-btn"
                    onClick={() => navigate("/admin/add-screen")}
                >
                    <FaPlus /> Add Screen
                </button>
            </div>

            <div className="screen-count-card">
                <FaDesktop />
                <div>
                    <h3>{screens.length}</h3>
                    <p>Total Screens</p>
                </div>
            </div>

            <div className="screens-table-card">
                <h4>All Screens</h4>

                {loading ? (
                    <p className="screen-message">Loading screens...</p>
                ) : screens.length === 0 ? (
                    <div className="screen-empty">
                        <FaDesktop />
                        <h5>No Screens Found</h5>
                        <p>Add your first screen to get started.</p>

                        <button
                            className="add-screen-btn"
                            onClick={() => navigate("/admin/add-screen")}
                        >
                            Add Screen
                        </button>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="screens-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Screen Name</th>
                                    <th>Theatre</th>
                                    <th>Total Seats</th>
                                    <th>Actions</th>
                                    <th>Actions</th>

                                </tr>
                            </thead>

                            <tbody>
                                {screens.map((screen) => (
                                    <tr key={screen.screen_id}>
                                        <td>#{screen.screen_id}</td>

                                        <td>
                                            <div className="screen-name">
                                                <FaDesktop />
                                                {screen.screen_name}
                                            </div>
                                        </td>

                                        <td>
                                            <div className="screen-theatre">
                                                <FaBuilding />
                                                {screen.theatre_name}
                                            </div>
                                            <small className="screen-address">
                                                {screen.theatre_address}
                                            </small>
                                        </td>

                                        <td>
                                            <div className="screen-seats">
                                                <FaChair />
                                                {screen.total_seats}
                                            </div>
                                        </td>

                                        <td>
                                            <button
                                                className="edit-screen-btn"
                                                onClick={() => navigate(
                                                    `/admin/edit-screen/${screen.screen_id}`
                                                )}
                                            >
                                                <FaEdit /> Edit
                                            </button>
                                        </td>
                                        <td>
                                            <button
                                                className="delete-screen-btn"
                                                onClick={() => setDeleteId(screen.screen_id)}
                                            >
                                                <FaTrash />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            {deleteId !== null && (
    <div className="screen-delete-overlay">
        <div className="screen-delete-modal">
            <FaTrash className="screen-delete-icon" />

            <h3>Delete Screen?</h3>

            <p>
                Are you sure you want to delete this screen?
                This action cannot be undone.
            </p>

            <div className="screen-delete-actions">
                <button
                    className="screen-cancel-btn"
                    onClick={() => setDeleteId(null)}
                    disabled={deleting}
                >
                    Cancel
                </button>

                <button
                    className="screen-confirm-btn"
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
                .admin-screens-page {
                    min-height: 100vh;
                    background: #141414;
                    color: white;
                    padding: 30px;
                }

                .screens-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 15px;
                    margin-bottom: 25px;
                }

                .screens-header h2 {
                    font-size: 27px;
                    font-weight: 700;
                    margin-bottom: 7px;
                }

                .screens-header p {
                    color: #a8a8b8;
                    margin: 0;
                }

                .add-screen-btn {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 9px;
                    padding: 11px 17px;
                    border: none;
                    border-radius: 7px;
                    background: #f04464;
                    color: white;
                    font-weight: 600;
                    cursor: pointer;
                }

                .add-screen-btn:hover {
                    background: #d93455;
                }

                .screen-count-card {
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

                .screen-count-card > svg {
                    font-size: 30px;
                    color: #f04464;
                }

                .screen-count-card h3 {
                    margin: 0;
                    font-weight: 700;
                }

                .screen-count-card p {
                    color: #a8a8b8;
                    margin: 3px 0 0;
                }

                .screens-table-card {
                    background: #1c1c27;
                    border: 1px solid #30303d;
                    border-radius: 12px;
                    padding: 23px;
                }

                .screens-table-card h4 {
                    font-size: 19px;
                    font-weight: 700;
                    margin-bottom: 22px;
                }

                .screens-table {
                    width: 100%;
                    min-width: 650px;
                    border-collapse: collapse;
                }

                .screens-table th {
                    background: #252632;
                    color: #a8a8b8;
                    padding: 15px;
                    text-align: left;
                    font-size: 14px;
                }

                .screens-table td {
                    padding: 16px 15px;
                    border-bottom: 1px solid #30303d;
                    vertical-align: middle;
                }

                .screen-name,
                .screen-theatre,
                .screen-seats {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }

                .screen-name svg,
                .screen-theatre svg,
                .screen-seats svg {
                    color: #f04464;
                    flex-shrink: 0;
                }

                .screen-address {
                    display: block;
                    color: #a8a8b8;
                    margin: 7px 0 0 25px;
                }

                .screen-message {
                    color: #a8a8b8;
                    text-align: center;
                    padding: 35px;
                }

                .screen-empty {
                    text-align: center;
                    padding: 45px 15px;
                }

                .screen-empty > svg {
                    font-size: 45px;
                    color: #f04464;
                    margin-bottom: 15px;
                }

                .screen-empty p {
                    color: #a8a8b8;
                }

                .edit-screen-btn {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 9px 13px;
                    border: none;
                    border-radius: 6px;
                    background: #2563eb;
                    color: white;
                    cursor: pointer;
                }
                
                    .screen-actions {
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        white-space: nowrap;
                    }

                    .screen-actions button {
                        height: 40px;
                        min-width: 40px;
                        display: inline-flex;
                        align-items: center;
                        justify-content: center;
                        gap: 7px;
                        padding: 9px 12px;
                        border: none;
                        border-radius: 7px;
                        color: white;
                        cursor: pointer;
                    }

                    .edit-screen-btn {
                        background: #2563eb;
                    }

                    .edit-screen-btn:hover {
                        background: #1d4ed8;
                    }

                    .delete-screen-btn {
                        background: #dc3545;
                    }

                    .delete-screen-btn:hover {
                        background: #bb2d3b;
                    }

                    .screen-delete-overlay {
                        position: fixed;
                        inset: 0;
                        z-index: 2000;
                        background: rgba(0, 0, 0, 0.75);
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        padding: 15px;
                    }

                    .screen-delete-modal {
                        width: 100%;
                        max-width: 420px;
                        padding: 30px;
                        border-radius: 12px;
                        background: #1c1c27;
                        border: 1px solid #30303d;
                        text-align: center;
                        box-shadow: 0 10px 35px rgba(0, 0, 0, 0.5);
                    }

                    .screen-delete-icon {
                        font-size: 38px;
                        color: #f04464;
                        margin-bottom: 18px;
                    }

                    .screen-delete-modal h3 {
                        font-size: 22px;
                        color: white;
                        margin-bottom: 12px;
                    }

                    .screen-delete-modal p {
                        color: #a8a8b8;
                        line-height: 1.6;
                    }

                    .screen-delete-actions {
                        display: flex;
                        gap: 12px;
                        margin-top: 25px;
                    }

                    .screen-delete-actions button {
                        flex: 1;
                        padding: 11px;
                        border: none;
                        border-radius: 7px;
                        color: white;
                        font-weight: 600;
                        cursor: pointer;
                    }

                    .screen-cancel-btn {
                        background: #343440;
                    }

                    .screen-confirm-btn {
                        background: #dc3545;
                    }

                    .screen-confirm-btn:hover {
                        background: #bb2d3b;
                    }

                    .screen-delete-actions button:disabled {
                        opacity: 0.6;
                        cursor: not-allowed;
                    }



                @media(max-width: 576px) {
                    .admin-screens-page {
                        padding: 20px 14px;
                    }

                    .screens-header {
                        align-items: flex-start;
                        flex-direction: column;
                    }

                    .screens-header h2 {
                        font-size: 22px;
                    }

                    .screens-table-card {
                        padding: 15px;
                    }
                }
            `}</style>
        </div>
    );
}

export default AdminScreens;
