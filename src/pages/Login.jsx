
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [role, setRole] = useState("user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const url = role === "admin"
        ? "https://movix-backend.duckdns.org/admin/login"
        : "https://movix-backend.duckdns.org/user/login";

      const response = await axios.post(
        url,
        {
          email: email.trim().toLowerCase(),
          password
        },
        { withCredentials: true }
      );

      if (response.data.status === "success") {
        if (role === "admin") {
          localStorage.setItem(
            "movix-current-admin",
            JSON.stringify({
              name: response.data.adminname,
              email: response.data.adminemail
            })
          );

          window.dispatchEvent(new Event("movix-admin-auth-change"));
          toast.success("Admin login successful!");
          navigate("/admin/dashboard");
        } else {
          localStorage.setItem(
            "movix-current-user",
            JSON.stringify({
              name: response.data.username,
              email: response.data.useremail
            })
          );

          window.dispatchEvent(new Event("movix-auth-change"));
          toast.success("Login successful!");
          navigate("/");
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="login-page">
      <div className="login-card">

        <p className="movix-tagline text-center">WELCOME BACK</p>

        <h2 className="login-title">Login to Movix</h2>

        <p className="login-subtitle">
          Sign in to continue your movie journey.
        </p>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleLogin}>

          {/* LOGIN ROLE */}
          <div className="mb-4">
            <label className="form-label d-block">Login As</label>

            <div className="form-check form-check-inline">
              <input
                className="form-check-input"
                type="radio"
                name="role"
                id="login-user"
                value="user"
                checked={role === "user"}
                onChange={(e) => {
                  setRole(e.target.value);
                  setError("");
                }}
              />
              <label className="form-check-label" htmlFor="login-user">
                User
              </label>
            </div>

            <div className="form-check form-check-inline">
              <input
                className="form-check-input"
                type="radio"
                name="role"
                id="login-admin"
                value="admin"
                checked={role === "admin"}
                onChange={(e) => {
                  setRole(e.target.value);
                  setError("");
                }}
              />
              <label className="form-check-label" htmlFor="login-admin">
                Admin
              </label>
            </div>
          </div>

          {/* EMAIL */}
          <div className="mb-3">
            <label className="form-label" htmlFor="login-email">
              Email Address
            </label>
            <input
              id="login-email"
              className="form-control"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          {/* PASSWORD */}
          <div className="mb-3">
            <label className="form-label" htmlFor="login-password">
              Password
            </label>

            <div className="input-group">
              <input
                id="login-password"
                className="form-control"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="btn password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          {/* FORGOT PASSWORD */}
          <div className="text-end mb-4">
            <Link
              to={role === "admin"
                ? "/admin/forgot-password"
                : "/forgot-password"}
              className="forgot-link"
            >
              Forgot Password?
            </Link>
          </div>

          {/* LOGIN BUTTON */}
          <button
            type="submit"
            className="login-btn"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="login-footer">
          Don't have an account?{" "}
          <Link to={role === "admin" ? "/admin/register" : "/signup"}>
            Create Account
          </Link>
        </p>

      </div>
    </section>
  );
}

export default Login;
