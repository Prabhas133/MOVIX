
import React from "react";
import { Link } from "react-router-dom";

const Navbar = ({ currentUser, currentAdmin, handleLogout }) => {

    // Select payment history page based on login role
    const paymentHistoryPath = currentAdmin
        ? "/admin/payment-history"
        : "/payment-history";

    return (
        <nav className="navbar navbar-expand-lg navbar-dark movix-navbar">
            <div className="container">

                <Link className="navbar-brand movix-logo" to="/">
                    MOV<span>IX</span>
                </Link>

                <button
                    className="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#movixNavbar"
                    aria-controls="movixNavbar"
                    aria-expanded="false"
                    aria-label="Toggle navigation"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div className="collapse navbar-collapse" id="movixNavbar">

                    <div className="navbar-nav mx-auto gap-lg-4">

                        <Link className="nav-link" to="/">
                            Home
                        </Link>

                        <Link className="nav-link" to="/#movies">
                            Movies
                        </Link>

                        <Link className="nav-link" to="/#about">
                            About
                        </Link>

                        {(currentUser || currentAdmin) && (
                            <Link
                                to={paymentHistoryPath}
                                className="nav-link"
                            >
                                Payment History
                            </Link>
                        )}

                        {currentAdmin ? (
                            <Link
                                className="nav-link"
                                to="/admin/dashboard"
                            >
                                Dashboard
                            </Link>
                        ) : currentUser ? (
                            <Link
                                className="nav-link"
                                to="/my-bookings"
                            >
                                My Bookings
                            </Link>
                        ) : null}

                    </div>

                    <div className="navbar-actions ms-auto">

                        {(currentUser || currentAdmin) ? (
                            <button
                                className="btn movix-login-btn"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="btn movix-login-btn"
                                >
                                    Login
                                </Link>

                                <Link
                                    to="/signup"
                                    className="btn movix-signup-btn"
                                >
                                    Sign Up
                                </Link>
                            </>
                        )}

                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
