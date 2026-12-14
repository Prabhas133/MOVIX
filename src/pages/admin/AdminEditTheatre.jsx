
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { FaBuilding, FaMapMarkerAlt, FaSave, FaArrowLeft } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function AdminEditTheatre() {
    const { theatre_id } = useParams();
    const navigate = useNavigate();

    const [theatreName, setTheatreName] = useState("");
    const [theatreAddress, setTheatreAddress] = useState("");
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        fetchTheatre();
    }, [theatre_id]);

    const fetchTheatre = async () => {
        try {
            setLoading(true);

            const response = await axios.get(
                "https://movix-backend.duckdns.org/admin/theatres",
                { withCredentials: true }
            );

            const theatre = response.data.theatres.find(
                item => String(item.theatre_id) === String(theatre_id)
            );

            if (!theatre) {
                toast.error("Theatre not found");
                navigate("/admin/theatres");
                return;
            }

            setTheatreName(theatre.theatre_name);
            setTheatreAddress(theatre.theatre_address);

        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to fetch theatre"
            );
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();

        if (!theatreName.trim() || !theatreAddress.trim()) {
            toast.error("Please fill all fields");
            return;
        }

        try {
            setUpdating(true);

            const response = await axios.put(
                `https://movix-backend.duckdns.org/admin/theatres/update/${theatre_id}`,
                {
                    theatre_name: theatreName.trim(),
                    theatre_address: theatreAddress.trim()
                },
                { withCredentials: true }
            );

            if (response.data.status === "success") {
                toast.success("Theatre updated successfully!");

                setTimeout(() => {
                    navigate("/admin/theatres");
                }, 1000);
            }

        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to update theatre"
            );
        } finally {
            setUpdating(false);
        }
    };

    if (loading) {
        return (
            <div className="edit-theatre-loading">
                Loading theatre details...
            </div>
        );
    }

    return (
        <div className="edit-theatre-page">
            <ToastContainer theme="dark" position="top-right" />

            <div className="edit-theatre-header">
                <div>
                    <h2>Edit Theatre</h2>
                    <p>Update your theatre information</p>
                </div>

                <button
                    className="back-theatre-btn"
                    onClick={() => navigate("/admin/theatres")}
                >
                    <FaArrowLeft /> Back
                </button>
            </div>

            <div className="edit-theatre-card">
                <h3><FaBuilding /> Theatre Details</h3>

                <form onSubmit={handleUpdate}>
                    <label>Theatre Name</label>

                    <div className="edit-theatre-input">
                        <FaBuilding />
                        <input
                            type="text"
                            value={theatreName}
                            onChange={(e) => setTheatreName(e.target.value)}
                            placeholder="Enter theatre name"
                        />
                    </div>

                    <label>Theatre Address</label>

                    <div className="edit-theatre-input address-field">
                        <FaMapMarkerAlt />
                        <textarea
                            rows="4"
                            value={theatreAddress}
                            onChange={(e) => setTheatreAddress(e.target.value)}
                            placeholder="Enter theatre address"
                        />
                    </div>

                    <button type="submit" disabled={updating}>
                        <FaSave />
                        {updating ? "Updating..." : "Update Theatre"}
                    </button>
                </form>
            </div>

            <style>{`
                .edit-theatre-page {
                    min-height: 100vh;
                    background: #141414;
                    color: white;
                    padding: 30px;
                }

                .edit-theatre-loading {
                    min-height: 100vh;
                    display: grid;
                    place-items: center;
                    background: #141414;
                    color: white;
                }

                .edit-theatre-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 15px;
                    margin-bottom: 30px;
                }

                .edit-theatre-header h2 {
                    font-size: 27px;
                    font-weight: 700;
                }

                .edit-theatre-header p {
                    color: #a8a8b8;
                }

                .edit-theatre-card {
                    max-width: 650px;
                    padding: 30px;
                    background: #1c1c27;
                    border: 1px solid #30303d;
                    border-radius: 12px;
                }

                .edit-theatre-card h3 {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    font-size: 21px;
                    margin-bottom: 25px;
                }

                .edit-theatre-card h3 svg,
                .edit-theatre-input svg {
                    color: #f04464;
                }

                .edit-theatre-card label {
                    display: block;
                    font-weight: 600;
                    margin: 18px 0 9px;
                }

                .edit-theatre-input {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 0 14px;
                    background: #252632;
                    border: 1px solid #383846;
                    border-radius: 7px;
                }

                .edit-theatre-input input,
                .edit-theatre-input textarea {
                    width: 100%;
                    padding: 14px 0;
                    background: transparent;
                    border: none;
                    outline: none;
                    color: white;
                    resize: vertical;
                }

                .edit-theatre-input input::placeholder,
                .edit-theatre-input textarea::placeholder {
                    color: #858594;
                }

                .address-field {
                    align-items: flex-start;
                }

                .address-field svg {
                    margin-top: 17px;
                }

                .edit-theatre-card form > button {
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

                .edit-theatre-card form > button:hover {
                    background: #d93455;
                }

                .edit-theatre-card form > button:disabled {
                    opacity: .6;
                    cursor: not-allowed;
                }

                .back-theatre-btn {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 10px 15px;
                    border: 1px solid #414252;
                    border-radius: 7px;
                    background: #252632;
                    color: white;
                }

                @media(max-width: 576px) {
                    .edit-theatre-page {
                        padding: 20px 14px;
                    }

                    .edit-theatre-card {
                        padding: 20px;
                    }

                    .edit-theatre-header h2 {
                        font-size: 22px;
                    }
                }
            `}</style>
        </div>
    );
}

export default AdminEditTheatre;
