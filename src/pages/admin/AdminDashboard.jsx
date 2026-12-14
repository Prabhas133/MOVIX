
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
    FaFilm,
    FaTicketAlt,
    FaCalendarAlt,
    FaBuilding,
    FaUsers,
    FaSignOutAlt,
    FaPlus,
    FaHome,
    FaTimes,
    FaBars,
    FaDesktop,
    FaCreditCard
} from "react-icons/fa";



const AdminDashboard = () => {
    const navigate = useNavigate();

    const [admin, setAdmin] = useState({});
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [stats, setStats] = useState({
        total_movies: 0,
        now_showing: 0,
        upcoming: 0,
        total_shows: 0,
        total_bookings: 0
    });

    useEffect(() => {
        console.log("AdminDashboard mounted");

        try {
            const adminData = JSON.parse(
                localStorage.getItem("movix-current-admin") || "{}"
            );
            setAdmin(adminData || {});
        } catch (error) {
            console.error("Admin localStorage error:", error);
            setAdmin({});
        }

        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(
                "https://movix-backend.duckdns.org/admin/dashboard",
                { withCredentials: true }
            );

            if (response.data.status === "success") {
                const statistics = response.data?.statistics || {};

                setStats({
                    total_movies: statistics.total_movies ?? 0,
                    now_showing: statistics.now_showing ?? 0,
                    upcoming: statistics.upcoming ?? 0,
                    total_shows: statistics.total_shows ?? 0,
                    total_bookings: statistics.total_bookings ?? 0
                });
            } else {
                setError(response.data.message || "Unable to load dashboard");
            }
        } catch (err) {
            console.error("Dashboard error:", err.response?.data || err);
            setError(
                err.response?.data?.message || "Unable to load dashboard"
            );
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await axios.post(
                "https://movix-backend.duckdns.org/admin/logout",
                {},
                { withCredentials: true }
            );

            localStorage.removeItem("movix-current-admin");
            window.dispatchEvent(new Event("movix-admin-auth-change"));
            navigate("/login");
        } catch (err) {
            console.error("Logout error:", err.response?.data || err);
            setError("Unable to logout. Please try again.");
        }
    };

    const menuItems = [
        { name: "Dashboard", icon: <FaHome />, path: "/admin/dashboard" },
        { name: "Movies", icon: <FaFilm />, path: "/admin/movies" },
        { name: "Theatres", icon: <FaBuilding />, path: "/admin/theatres" },
        { name: "Screens", icon: <FaDesktop />, path: "/admin/screens" },
        { name: "Shows", icon: <FaCalendarAlt />, path: "/admin/shows" },
        { name: "Add Movie", icon: <FaPlus />, path: "/admin/add-movie" },
        { name: "Add Theatre", icon: <FaPlus />, path: "/admin/add-theatre" },
        { name: "Add Screen", icon: <FaDesktop />, path: "/admin/add-screen" },
        { name: "Add Show", icon: <FaPlus />, path: "/admin/add-show" },
        { name: "Bookings", icon: <FaTicketAlt />, path: "/admin/bookings" },
        { name: "Payment History", icon: <FaCreditCard />, path: "/admin/payment-history" }
    ];

    const cards = [
        {
            title: "Total Movies",
            value: stats.total_movies,
            icon: <FaFilm />,
            color: "#f04464"
        },
        {
            title: "Now Showing",
            value: stats.now_showing,
            icon: <FaTicketAlt />,
            color: "#a78bfa"
        },
        {
            title: "Upcoming Movies",
            value: stats.upcoming,
            icon: <FaCalendarAlt />,
            color: "#f59e0b"
        },
        {
            title: "Total Shows",
            value: stats.total_shows,
            icon: <FaBuilding />,
            color: "#60a5fa"
        },
        {
            title: "Total Bookings",
            value: stats.total_bookings,
            icon: <FaUsers />,
            color: "#4ade80"
        }
    ];

    return (
        <>
            <style>{`
        * {
          box-sizing: border-box;
        }

        .admin-page {
          min-height: 100vh;
          width: 100%;
          overflow-x: hidden;
          background: #141414;
          color: #fff;
        }

        .admin-sidebar {
          width: 250px;
          height: 100vh;
          min-height: 100vh;
          position: fixed;
          top: 0;
          left: 0;
          z-index: 1050;
          overflow-y: auto;
          background: #1c1c27;
          border-right: 1px solid #30303d;
          transition: transform .3s ease;
        }

        .admin-logo {
          color: white;
          font-size: 30px;
          font-weight: 800;
        }

        .admin-logo span {
          color: #f04464;
        }

        .admin-menu button {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 13px 15px;
          margin-bottom: 7px;
          border: 0;
          border-radius: 8px;
          color: #a8a8b8;
          background: transparent;
          text-align: left;
          transition: .2s;
        }

        .admin-menu button:hover,
        .admin-menu button.active {
          color: white;
          background: #f04464;
        }

        .admin-main {
          margin-left: 250px;
          min-height: 100vh;
          min-width: 0;
          width: calc(100% - 250px);
        }

        .admin-header {
          min-height: 85px;
          width: 100%;
          background: #1c1c27;
          border-bottom: 1px solid #30303d;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
        }

        .admin-header > div,
        .admin-header-right,
        .admin-profile {
          min-width: 0;
        }

        .admin-profile {
          text-align: right;
          overflow-wrap: anywhere;
        }

        .admin-home-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: #f04464;
          color: #fff;
          border: none;
          padding: 10px 15px;
          border-radius: 8px;
          white-space: nowrap;
        }

        .admin-home-btn:hover {
          background: #d93455;
          color: #fff;
        }

        .admin-card {
          min-width: 0;
          background: #1c1c27;
          border: 1px solid #30303d;
          border-radius: 12px;
          transition: transform .2s;
        }

        .admin-card:hover {
          transform: translateY(-3px);
        }

        .admin-stat-icon {
          flex: 0 0 48px;
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: #252632;
          font-size: 21px;
        }

        .admin-stats-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
        }

        .admin-management-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .admin-action-btn,
        .admin-secondary-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 42px;
          padding: 10px 16px;
          border-radius: 7px;
          white-space: normal;
        }

        .admin-action-btn {
          background: #f04464;
          border: none;
          color: white;
        }

        .admin-action-btn:hover {
          background: #d93455;
          color: white;
        }

        .admin-secondary-btn {
          background: #252632;
          border: 1px solid #414252;
          color: white;
        }

        .admin-secondary-btn:hover {
          background: #343440;
          color: white;
        }

        .admin-muted {
          color: #a8a8b8;
        }

        .admin-overlay {
          display: none;
        }

        @media (max-width: 1199.98px) {
          .admin-stats-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 991.98px) {
          .admin-sidebar {
            transform: translateX(-100%);
          }

          .admin-sidebar.show {
            transform: translateX(0);
          }

          .admin-main {
            margin-left: 0;
            width: 100%;
          }

          .admin-overlay.show {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,.65);
            z-index: 1040;
          }

          .admin-stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 767.98px) {
          .admin-header {
            align-items: flex-start;
            flex-wrap: wrap;
          }

          .admin-header-right {
            width: 100%;
            justify-content: space-between;
          }

          .admin-profile {
            text-align: left;
          }

          .admin-management-grid {
            grid-template-columns: minmax(0, 1fr);
          }
        }

        @media (max-width: 575.98px) {
          .admin-sidebar {
            width: min(280px, 85vw);
          }

          .admin-header {
            padding: 14px !important;
            gap: 14px;
          }

          .admin-header h5 {
            font-size: 17px;
          }

          .admin-header p,
          .admin-profile small {
            font-size: 13px;
          }

          .admin-header-right {
            align-items: center;
            gap: 10px !important;
          }

          .admin-profile h6 {
            font-size: 14px;
          }

          .admin-home-btn {
            padding: 9px 11px;
            font-size: 13px;
          }

          .admin-stats-grid {
            grid-template-columns: minmax(0, 1fr);
            gap: 12px;
          }

          .admin-card {
            padding: 16px !important;
          }

          .admin-card h5 {
            font-size: 17px;
          }

          .admin-card p {
            font-size: 14px;
          }

          .admin-stat-icon {
            width: 44px;
            height: 44px;
            flex-basis: 44px;
          }

          .admin-action-btn,
          .admin-secondary-btn {
            flex: 1 1 auto;
            font-size: 13px;
            padding: 9px 10px;
          }
        }

        @media (max-width: 360px) {
          .admin-header-right {
            align-items: flex-start;
            flex-direction: column;
          }

          .admin-home-btn {
            width: 100%;
          }

          .admin-page h3 {
            font-size: 22px;
          }

          .admin-page h5 {
            font-size: 17px;
          }
        }
      `}</style>

            <div className="admin-page">

                <div
                    className={`admin-overlay ${sidebarOpen ? "show" : ""}`}
                    onClick={() => setSidebarOpen(false)}
                />

                <aside
                    className={`admin-sidebar p-3 d-flex flex-column ${sidebarOpen ? "show" : ""
                        }`}
                >
                    <div className="d-flex justify-content-between align-items-center px-2 py-3 border-bottom border-secondary">
                        <div>
                            <h2 className="admin-logo mb-0">
                                MOV<span>IX</span>
                            </h2>
                            <small className="admin-muted">ADMIN PANEL</small>
                        </div>

                        <button
                            className="btn text-white d-lg-none"
                            onClick={() => setSidebarOpen(false)}
                        >
                            <FaTimes />
                        </button>
                    </div>

                    <div className="mt-4 admin-menu">
                        <small className="admin-muted px-2 fw-bold">
                            MAIN MENU
                        </small>

                        {menuItems.map((item, index) => (
                            <button
                                key={item.path}
                                className={index === 0 ? "active mt-3" : "mt-2"}
                                onClick={() => {
                                    navigate(item.path);
                                    setSidebarOpen(false);
                                }}
                            >
                                {item.icon}
                                {item.name}
                            </button>
                        ))}
                    </div>

                    <div className="mt-auto pt-4">
                        <button
                            className="w-100 btn text-danger text-start p-3"
                            onClick={handleLogout}
                        >
                            <FaSignOutAlt className="me-3" />
                            Logout
                        </button>
                    </div>
                </aside>

                <main className="admin-main">

                    <header className="admin-header p-3">
                        <div className="d-flex align-items-center gap-3">
                            <button
                                className="btn text-white d-lg-none"
                                onClick={() => setSidebarOpen(true)}
                            >
                                <FaBars size={22} />
                            </button>

                            <div>
                                <h5 className="mb-1">Admin Dashboard</h5>
                                <p className="admin-muted mb-0">
                                    Welcome to your admin panel
                                </p>
                            </div>
                        </div>

                        <div className="admin-header-right d-flex align-items-center gap-3">
                            <div className="admin-profile">
                                <h6 className="mb-1">{admin?.name || "Admin"}</h6>
                                <small className="admin-muted">{admin?.email || ""}</small>
                            </div>

                            <button
                                className="admin-home-btn"
                                onClick={() => navigate("/")}
                            >
                                <FaHome className="me-2" />
                                Back to Home
                            </button>
                        </div>
                    </header>

                    <div className="container-fluid p-3 p-md-4">

                        <div className="mb-4">
                            <h3 className="fw-bold">
                                Welcome, {admin?.name || "Admin"}!
                            </h3>
                            <p className="admin-muted mb-0">
                                Here's what's happening with your cinema today.
                            </p>
                        </div>

                        {error && (
                            <div className="alert alert-danger d-flex justify-content-between align-items-center">
                                {error}
                                <button
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={fetchDashboard}
                                >
                                    Retry
                                </button>
                            </div>
                        )}

                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h5 className="fw-bold mb-0">Overview</h5>
                            <small className="admin-muted">
                                Platform Statistics
                            </small>
                        </div>

                        <div className="admin-stats-grid">
                            {cards.map((card) => (
                                <div key={card.title}>
                                    <div className="admin-card p-3 p-md-4 h-100">
                                        <div className="d-flex justify-content-between align-items-center">
                                            <div>
                                                <p className="admin-muted mb-2">
                                                    {card.title}
                                                </p>
                                                <h2 className="fw-bold mb-1">
                                                    {loading ? "..." : card.value}
                                                </h2>
                                                <small className="admin-muted">
                                                    Current total
                                                </small>
                                            </div>

                                            <div
                                                className="admin-stat-icon"
                                                style={{ color: card.color }}
                                            >
                                                {card.icon}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <h5 className="fw-bold mt-4 mb-3">
                            Quick Management
                        </h5>

                        <div className="admin-management-grid">

                            <div>
                                <div className="admin-card p-3 p-md-4 h-100">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <div>
                                            <h5 className="fw-bold">
                                                Movie Management
                                            </h5>
                                            <p className="admin-muted mb-0">
                                                Manage your movie collection.
                                            </p>
                                        </div>
                                        <FaFilm size={27} color="#f04464" />
                                    </div>

                                    <div className="d-flex flex-wrap gap-2 mt-4">
                                        <button
                                            className="admin-action-btn"
                                            onClick={() => navigate("/admin/add-movie")}
                                        >
                                            <FaPlus className="me-2" />
                                            Add Movie
                                        </button>

                                        <button
                                            className="admin-secondary-btn"
                                            onClick={() => navigate("/admin/movies")}
                                        >
                                            View Movies
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div className="admin-card p-3 p-md-4 h-100">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <div>
                                            <h5 className="fw-bold">
                                                Show Management
                                            </h5>
                                            <p className="admin-muted mb-0">
                                                Manage theatres and show schedules.
                                            </p>
                                        </div>
                                        <FaCalendarAlt size={27} color="#f04464" />
                                    </div>

                                    <div className="d-flex flex-wrap gap-2 mt-4">
                                        <button
                                            className="admin-action-btn"
                                            onClick={() => navigate("/admin/shows")}
                                        >
                                            Manage Shows
                                        </button>

                                        <button
                                            className="admin-secondary-btn"
                                            onClick={() => navigate("/admin/theatres")}
                                        >
                                            Manage Theatres
                                        </button>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                </main>
            </div>
        </>
    );
};

export default AdminDashboard;
