
import React, { useState } from "react";
import axios from "axios";
import { FaBuilding, FaMapMarkerAlt, FaPlus } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function AdminAddTheatre() {
    const [theatreName, setTheatreName] = useState("");
    const [theatreAddress, setTheatreAddress] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!theatreName.trim() || !theatreAddress.trim()) {
            toast.error("Please fill all fields");
            return;
        }

        try {
            setLoading(true);

            const response = await axios.post(
                "https://movix-backend.duckdns.org/admin/theatres/add",
                {
                    theatre_name: theatreName.trim(),
                    theatre_address: theatreAddress.trim()
                },
                { withCredentials: true }
            );

            if (response.data.status === "success") {
                toast.success("Theatre added successfully!");
                setTheatreName("");
                setTheatreAddress("");
            }
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to add theatre"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="add-theatre-page">
            <ToastContainer theme="dark" position="top-right" />

            <div className="theatre-heading">
                <div>
                    <h2>Theatre Management</h2>
                    <p>Add a new theatre to MOVIX</p>
                </div>
                <FaBuilding className="heading-icon" />
            </div>

            <div className="theatre-form-card">
                <div className="form-title">
                    <FaPlus />
                    <h3>Add New Theatre</h3>
                </div>

                <form onSubmit={handleSubmit}>
                    <label>Theatre Name</label>
                    <div className="theatre-input">
                        <FaBuilding />
                        <input
                            type="text"
                            placeholder="Enter theatre name"
                            value={theatreName}
                            onChange={(e) => setTheatreName(e.target.value)}
                        />
                    </div>

                    <label>Theatre Address</label>
                    <div className="theatre-input address-input">
                        <FaMapMarkerAlt />
                        <textarea
                            placeholder="Enter theatre address"
                            value={theatreAddress}
                            onChange={(e) => setTheatreAddress(e.target.value)}
                            rows="4"
                        />
                    </div>

                    <button type="submit" disabled={loading}>
                        {loading ? "Adding Theatre..." : "Add Theatre"}
                    </button>
                </form>
            </div>

            <style>{`
                .add-theatre-page {
                    min-height: 100vh;
                    background: #141414;
                    color: #fff;
                    padding: 35px;
                }

                .theatre-heading {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 30px;
                }

                .theatre-heading h2 {
                    font-size: 27px;
                    font-weight: 700;
                    margin-bottom: 7px;
                }

                .theatre-heading p {
                    color: #a8a8b8;
                    margin: 0;
                }

                .heading-icon {
                    font-size: 38px;
                    color: #f04464;
                }

                .theatre-form-card {
                    background: #1c1c27;
                    max-width: 650px;
                    padding: 30px;
                    border-radius: 12px;
                    border: 1px solid #30303d;
                }

                .form-title {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    color: #f04464;
                    margin-bottom: 28px;
                }

                .form-title h3 {
                    color: #fff;
                    font-size: 21px;
                    margin: 0;
                }

                .theatre-form-card label {
                    display: block;
                    margin: 18px 0 9px;
                    font-weight: 600;
                }

                .theatre-input {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    background: #252632;
                    border: 1px solid #383846;
                    border-radius: 7px;
                    padding: 0 14px;
                }

                .theatre-input svg {
                    color: #f04464;
                    flex-shrink: 0;
                }

                .theatre-input input,
                .theatre-input textarea {
                    width: 100%;
                    background: transparent;
                    border: none;
                    outline: none;
                    color: #fff;
                    padding: 14px 0;
                    font-size: 15px;
                    resize: vertical;
                }

                .theatre-input input::placeholder,
                .theatre-input textarea::placeholder {
                    color: #858594;
                }

                .address-input {
                    align-items: flex-start;
                }

                .address-input svg {
                    margin-top: 16px;
                }

                .theatre-form-card button {
                    width: 100%;
                    margin-top: 28px;
                    padding: 13px;
                    border: none;
                    border-radius: 7px;
                    background: #f04464;
                    color: white;
                    font-size: 16px;
                    font-weight: 600;
                    cursor: pointer;
                }

                .theatre-form-card button:hover {
                    background: #d93455;
                }

                .theatre-form-card button:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                @media (max-width: 576px) {
                    .add-theatre-page {
                        padding: 20px 14px;
                    }

                    .theatre-form-card {
                        padding: 20px;
                    }

                    .theatre-heading h2 {
                        font-size: 22px;
                    }
                }
            `}</style>
        </div>
    );
}

export default AdminAddTheatre;
