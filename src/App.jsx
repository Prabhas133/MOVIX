
import "./App.css";
import { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation
} from "react-router-dom";



import Home from "./pages/Home.jsx";
import MovieDetails from "./pages/MovieDetails.jsx";
import SeatSelection from "./pages/SeatSelection.jsx";
import Payment from "./pages/Payment.jsx";
import Confirmation from "./pages/Confirmation.jsx";
import MyBookings from "./pages/MyBookings.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import ProtectedRoute from "./pages/ProtectedRoute.jsx";
import OTPVerification from "./pages/OTPVerification";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminAddMovie from "./pages/admin/AddMovies.jsx";
import AdminMovies from "./pages/admin/AdminMovies.jsx";
import AdminEditMovie from "./pages/admin/AdminEditMovie.jsx";
import AdminAddTheatre from "./pages/admin/AdminAddTheatre.jsx";
import AdminTheatres from "./pages/admin/AdminTheatres.jsx";
import AdminEditTheatre from "./pages/admin/AdminEditTheatre.jsx";
import AdminAddScreen from "./pages/admin/AdminAddScreen.jsx";
import AdminScreens from "./pages/admin/AdminScreens.jsx";
import AdminEditScreen from "./pages/admin/AdminEditScreen.jsx";
import AdminAddShow from "./pages/admin/AdminAddShow.jsx";
import AdminShows from "./pages/admin/AdminShows.jsx";
import AdminBookings from "./pages/admin/AdminBookings.jsx";
import AdminPaymentHistory from "./pages/admin/AdminPaymentHistory.jsx";

import Navbar from "./components/Navbar.jsx";

import heroImage from "./assets/M.png";



import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function AppContent() {
  const location = useLocation();

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("movix-current-user") || "null"
      );
    } catch {
      return null;
    }
  });

  const [currentAdmin, setCurrentAdmin] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("movix-current-admin") || "null"
      );
    } catch {
      return null;
    }
  });

  // Synchronize login status
  useEffect(() => {
    const syncUser = () => {
      try {
        setCurrentUser(
          JSON.parse(
            localStorage.getItem("movix-current-user") || "null"
          )
        );
      } catch {
        setCurrentUser(null);
      }
    };

    const syncAdmin = () => {
      try {
        setCurrentAdmin(
          JSON.parse(
            localStorage.getItem("movix-current-admin") || "null"
          )
        );
      } catch {
        setCurrentAdmin(null);
      }
    };

    window.addEventListener("storage", syncUser);
    window.addEventListener("movix-auth-change", syncUser);
    window.addEventListener("storage", syncAdmin);
    window.addEventListener("movix-admin-auth-change", syncAdmin);

    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("movix-auth-change", syncUser);
      window.removeEventListener("storage", syncAdmin);
      window.removeEventListener("movix-admin-auth-change", syncAdmin);
    };
  }, []);



  // Scroll to selected section
  useEffect(() => {
    if (location.pathname !== "/" || !location.hash) return;

    const sectionId = location.hash.slice(1);

    const timer = setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 150);

    return () => clearTimeout(timer);
  }, [location.pathname, location.hash]);

  // Scroll to top when navigating
  useEffect(() => {
    if (location.pathname === "/" && location.hash) return;

    window.scrollTo({
      top: 0,
      behavior: "instant"
    });
  }, [location.pathname, location.hash]);

  const handleLogout = () => {
    localStorage.removeItem("movix-current-user");
    setCurrentUser(null);
    window.dispatchEvent(new Event("movix-auth-change"));
  };

  const isAdminDashboard =
    location.pathname === "/admin/dashboard";

  return (
    <div className="movix-app">

      {isAdminDashboard ? (
        <Routes>
          <Route
            path="/admin/dashboard"
            element={<AdminDashboard />}
          />
        </Routes>
      ) : (
        <>
          <Navbar
            currentUser={currentUser}
            currentAdmin={currentAdmin}
            handleLogout={handleLogout}
          />

          <Routes>
            <Route
              path="/"
              element={
                <>
                  <section className="movix-hero">
                    <div className="container">
                      <div className="row align-items-center">
                        <div className="col-lg-7">
                          <p className="movix-tagline">
                            YOUR CINEMA EXPERIENCE STARTS HERE
                          </p>

                          <h1 className="display-3 fw-bold">
                            Movies that move <span>you.</span>
                          </h1>

                          <p className="hero-description">
                            Discover your next favorite movie and book
                            your perfect seat with Movix.
                          </p>

                          <a
                            href="/#movies"
                            className="btn movix-btn btn-lg mt-3"
                          >
                            Explore Movies →
                          </a>
                        </div>

                        <div className="col-lg-5 movix-hero-image">
                          <img
                            src={heroImage}
                            alt="Cinematic movie experience"
                          />
                        </div>
                      </div>
                    </div>
                  </section>

                  <Home />
                </>
              }
            />

            {/* PUBLIC ROUTES */}

            <Route path="/" element={<Home />} />

            <Route
              path="/verify-otp"
              element={<OTPVerification />}
            />

            <Route
              path="/admin/verify-otp"
              element={<OTPVerification />}
            />

            <Route path="/login" element={<Login />} />

            <Route path="/signup" element={<Signup />} />


            {/* USER PROTECTED ROUTES */}

            <Route
              path="/movie/:id"
              element={
                <ProtectedRoute allowedRole="user">
                  <MovieDetails />
                </ProtectedRoute>
              }
            />

            <Route
              path="/select-seats"
              element={
                <ProtectedRoute allowedRole="user">
                  <SeatSelection />
                </ProtectedRoute>
              }
            />

            <Route
              path="/payment-history"
              element={
                <ProtectedRoute allowedRole="user">
                  <Payment />
                </ProtectedRoute>
              }
            />

            <Route
              path="/booking-confirmation"
              element={
                <ProtectedRoute allowedRole="user">
                  <Confirmation />
                </ProtectedRoute>
              }
            />

            <Route
              path="/my-bookings"
              element={
                <ProtectedRoute allowedRole="user">
                  <MyBookings />
                </ProtectedRoute>
              }
            />


            {/* ADMIN PROTECTED ROUTES */}

            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/add-movie"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminAddMovie />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/movies"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminMovies />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/edit-movie/:movie_id"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminEditMovie />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/add-theatre"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminAddTheatre />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/theatres"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminTheatres />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/add-screen"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminAddScreen />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/edit-theatre/:theatre_id"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminEditTheatre />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/screens"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminScreens />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/edit-screen/:screen_id"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminEditScreen />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/add-show"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminAddShow />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/shows"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminShows />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/bookings"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminBookings />
                </ProtectedRoute>
              }
            />

                      <Route
            path="/admin/payment-history"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminPaymentHistory />
              </ProtectedRoute>
            }
          />
          </Routes>




          <footer className="movix-footer" id="about">
            <div className="container">
              <div className="row gy-4 align-items-start">

                <div className="col-12 col-md-4">
                  <div className="movix-logo">
                    MOV<span>IX</span>
                  </div>

                  <p className="movix-footer-description mt-3">
                    Your ultimate movie destination. Discover movies,
                    choose your perfect seats, and enjoy a seamless
                    cinema booking experience with Movix.
                  </p>
                </div>

                <div className="col-6 col-md-4">
                  <h5 className="movix-footer-heading">
                    About Movix
                  </h5>

                  <p className="movix-footer-text">
                    We make movie discovery and ticket booking simple.
                    Explore movies, compare showtimes, select seats,
                    and keep your digital tickets in one place.
                  </p>
                </div>

                <div className="col-6 col-md-4">
                  <h5 className="movix-footer-heading">
                    Quick Links
                  </h5>

                  <div className="movix-footer-links">
                    <a href="/">Home</a>
                    <a href="/#movies">Movies</a>
                    <a href="/#about">About</a>
                    <a href="/my-bookings">My Bookings</a>
                  </div>
                </div>

              </div>

              <div className="movix-footer-bottom">
                <p>© 2026 Movix. All rights reserved.</p>

                <div className="movix-social-links">
                  <a
                    href="https://www.linkedin.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i className="bi bi-linkedin"></i>
                  </a>

                  <a
                    href="https://github.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i className="bi bi-github"></i>
                  </a>
                </div>

                <p>
                  Made with <span>❤️</span> for movie lovers.
                </p>
              </div>
            </div>
          </footer>
        </>
      )}

      <ToastContainer
        position="top-right"
        autoClose={3000}
      />

    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
