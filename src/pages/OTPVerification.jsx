
import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import "./OTPverify.css";

function OTPVerification() {
  const navigate = useNavigate();
  const location = useLocation();

  const role = location.state?.role ||
    (location.pathname.startsWith("/admin/") ? "admin" : "user");

  const userEmail = location.state?.userEmail ||
    location.state?.useremail || "";

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerify = async (event) => {
    event.preventDefault();

    if (otp.trim().length !== 6) {
      toast.error("Please enter the 6-character OTP.");
      return;
    }

    try {
      setLoading(true);

      const url = role === "admin"
        ? "https://movix-backend.duckdns.org/admin/otpverify"
        : "https://movix-backend.duckdns.org/user/otpverify";

      const payload = role === "admin"
        ? { otp: otp.trim(), userEmail }
        : { otp: otp.trim() };

      const response = await axios.post(url, payload, {
        withCredentials: true,
        headers: { "Content-Type": "application/json" }
      });

      if (response.data.status === "success") {
        toast.success(response.data.message || "OTP verification successful");

        navigate("/login", {
          state: { role, message: "Account verified successfully. Please log in." }
        });
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || "OTP verification failed."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!userEmail) {
    return (
      <section className="otp-page">
        <div className="otp-card text-center">
          <h2>Verification Required</h2>
          <p>Please register your account first.</p>
          <Link
            to={role === "admin" ? "/admin/register" : "/signup"}
            className="otp-link"
          >
            Go to Registration
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="otp-page">
      <div className="otp-card">
        <p className="movix-tagline text-center">MOVIX VERIFICATION</p>

        <h2 className="otp-title">Verify Your Email</h2>

        <p className="otp-subtitle">
          {role === "admin" ? "Admin Verification" : "User Verification"}
        </p>

        <p className="otp-email">{userEmail}</p>

        <form onSubmit={handleVerify}>
          <div className="mb-4">
            <label className="form-label" htmlFor="otp">
              Enter OTP
            </label>
            <input
              id="otp"
              className="form-control text-center"
              type="text"
              placeholder="Enter 6-character OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              maxLength={6}
              autoComplete="one-time-code"
              required
            />
          </div>

          <button
            type="submit"
            className="otp-btn"
            disabled={loading}
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>

        <p className="otp-footer">
          Already verified? <Link to="/login">Login</Link>
        </p>
      </div>
    </section>
  );
}

export default OTPVerification;
