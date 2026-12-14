
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import "./Signup.css";

function Signup() {
  const navigate = useNavigate();
  const [role, setRole] = useState("user");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    username: "",
    useremail: "",
    useraddress: "",
    userpassword: "",
    userphone: "",
    usergender: "",
    useragree: false
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.userpassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (role === "admin" && !formData.useragree) {
      setError("Please accept the Terms & Conditions.");
      return;
    }

    try {
      setLoading(true);

      const url = role === "admin"
        ? "https://movix-backend.duckdns.org/admin/create"
        : "https://movix-backend.duckdns.org/user/register";

      const payload = {
        username: formData.username.trim(),
        useremail: formData.useremail.trim().toLowerCase(),
        useraddress: formData.useraddress.trim(),
        userpassword: formData.userpassword
      };

      if (role === "user") {
        payload.userphone = formData.userphone.trim();
        payload.usergender = formData.usergender;
      }
      console.log("Selected role:", role);
      console.log("API URL:", url);
      console.log("Payload:", payload);
      

      const response = await axios.post(url, payload, {
        withCredentials: true
      });

      console.log("Backend response:", response.data);

      if (response.data.status === "success") {
        toast.success(response.data.message || "OTP sent successfully");

        navigate(
          role === "admin" ? "/admin/verify-otp" : "/verify-otp",
          {
            state: {
              userEmail: formData.useremail.trim().toLowerCase()
            }
          }
        );
      } else {
        setError(response.data.message || "Registration failed.");
      }
    } catch (error) {
      console.log("Full error:", error);
      console.log("Response status:", error.response?.status);
      console.log("Response data:", error.response?.data);

      setMessage(
        error.response?.data?.message || "Admin registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="register-page">
      <div className="register-card">

        {/* ROLE SELECTION */}
        <div className="mb-4">
          <label className="form-label d-block">Register As</label>

          <div className="form-check form-check-inline">
            <input
              className="form-check-input"
              type="radio"
              name="role"
              id="register-user"
              value="user"
              checked={role === "user"}
              onChange={(e) => {
                setRole(e.target.value);
                setError("");
              }}
            />
            <label className="form-check-label" htmlFor="register-user">
              User
            </label>
          </div>

          <div className="form-check form-check-inline">
            <input
              className="form-check-input"
              type="radio"
              name="role"
              id="register-admin"
              value="admin"
              checked={role === "admin"}
              onChange={(e) => {
                setRole(e.target.value);
                setError("");
              }}
            />
            <label className="form-check-label" htmlFor="register-admin">
              Admin
            </label>
          </div>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSignup}>

          {/* USERNAME */}
          <div className="mb-3">
            <label className="form-label">Username</label>
            <input
              className="form-control"
              type="text"
              name="username"
              placeholder="Enter username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          {/* EMAIL */}
          <div className="mb-3">
            <label className="form-label">Email Address</label>
            <input
              className="form-control"
              type="email"
              name="useremail"
              placeholder="Enter email"
              value={formData.useremail}
              onChange={handleChange}
              required
            />
          </div>

          {/* ADDRESS */}
          <div className="mb-3">
            <label className="form-label">Address</label>
            <input
              className="form-control"
              type="text"
              name="useraddress"
              placeholder="Enter address"
              value={formData.useraddress}
              onChange={handleChange}
              required
            />
          </div>

          {/* PASSWORD */}
          <div className="mb-3">
            <label className="form-label">Password</label>
            <div className="input-group">
              <input
                className="form-control"
                type={showPassword ? "text" : "password"}
                name="userpassword"
                placeholder="Enter password"
                value={formData.userpassword}
                onChange={handleChange}
                minLength={8}
                required
              />
              <button
                type="button"
                className="btn btn-dark password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          {/* USER ONLY FIELDS */}
          {role === "user" && (
            <>
              <div className="mb-3">
                <label className="form-label">Phone Number</label>
                <input
                  className="form-control"
                  type="tel"
                  name="userphone"
                  placeholder="Enter phone number"
                  value={formData.userphone}
                  onChange={handleChange}
                />
              </div>

              <div className="mb-4">
                <label className="form-label d-block">Gender</label>

                {["Male", "Female", "Other"].map((gender) => (
                  <div className="form-check form-check-inline" key={gender}>
                    <input
                      className="form-check-input"
                      type="radio"
                      name="usergender"
                      id={`gender-${gender}`}
                      value={gender}
                      checked={formData.usergender === gender}
                      onChange={handleChange}
                    />
                    <label
                      className="form-check-label"
                      htmlFor={`gender-${gender}`}
                    >
                      {gender}
                    </label>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ADMIN ONLY */}
          {role === "admin" && (
            <div className="form-check mb-4">
              <input
                className="form-check-input"
                type="checkbox"
                id="useragree"
                name="useragree"
                checked={formData.useragree}
                onChange={handleChange}
              />
              <label className="form-check-label" htmlFor="useragree">
                I agree to the Terms & Conditions
              </label>
            </div>
          )}

          <button
            type="submit"
            className="register-btn"
            disabled={loading}
          >
            {loading
              ? "Registering..."
              : `Register as ${role === "admin" ? "Admin" : "User"}`}
          </button>
        </form>

        <p className="text-center mt-4 mb-0 register-footer">
          Already have an account? <Link to="/login">Login</Link>
        </p>

      </div>
    </section>
  );
}

export default Signup;




// Pervious frontend code , without integration of backend



// import { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";

// function Signup() {
//   const navigate = useNavigate();

//   const [name, setName] = useState("");
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [error, setError] = useState("");

//   const handleSignup = (event) => {
//     event.preventDefault();
//     setError("");

//     if (password.length < 6) {
//       setError("Password must contain at least 6 characters.");
//       return;
//     }

//     if (password !== confirmPassword) {
//       setError("Passwords do not match.");
//       return;
//     }

//     try {
//       const users = JSON.parse(
//         localStorage.getItem("movix-users") || "[]"
//       );

//       if (
//         users.some(
//           (user) => user.email.toLowerCase() === email.trim().toLowerCase()
//         )
//       ) {
//         setError("An account with this email already exists.");
//         return;
//       }

//       // Demo only: do not store real passwords in localStorage.
//       const newUser = {
//         name: name.trim(),
//         email: email.trim().toLowerCase(),
//         password,
//       };

//       localStorage.setItem(
//         "movix-users",
//         JSON.stringify([...users, newUser])
//       );

//       navigate("/login", {
//         state: { message: "Account created! Please log in." },
//       });
//     } catch {
//       setError("Unable to create your account. Please try again.");
//     }
//   };

//   return (
//     <section className="auth-page container">
//       <div className="auth-card">
//         <p className="movix-tagline text-center">JOIN MOVIX</p>
//         <h2 className="text-center fw-bold mb-2">Create Account</h2>
//         <p className="auth-subtitle text-center mb-4">
//           Create an account and enjoy your movie experience.
//         </p>

//         {error && <div className="alert alert-danger">{error}</div>}

//         <form onSubmit={handleSignup}>
//           <div className="mb-3">
//             <label className="form-label" htmlFor="signup-name">
//               Full Name
//             </label>
//             <input
//               id="signup-name"
//               className="form-control"
//               type="text"
//               placeholder="Enter your name"
//               value={name}
//               onChange={(e) => setName(e.target.value)}
//               autoComplete="name"
//               required
//             />
//           </div>

//           <div className="mb-3">
//             <label className="form-label" htmlFor="signup-email">
//               Email Address
//             </label>
//             <input
//               id="signup-email"
//               className="form-control"
//               type="email"
//               placeholder="you@example.com"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               autoComplete="email"
//               required
//             />
//           </div>

//           <div className="mb-3">
//             <label className="form-label" htmlFor="signup-password">
//               Password
//             </label>
//             <input
//               id="signup-password"
//               className="form-control"
//               type="password"
//               placeholder="At least 6 characters"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               autoComplete="new-password"
//               minLength={6}
//               required
//             />
//           </div>

//           <div className="mb-4">
//             <label className="form-label" htmlFor="confirm-password">
//               Confirm Password
//             </label>
//             <input
//               id="confirm-password"
//               className="form-control"
//               type="password"
//               placeholder="Re-enter your password"
//               value={confirmPassword}
//               onChange={(e) => setConfirmPassword(e.target.value)}
//               autoComplete="new-password"
//               required
//             />
//           </div>

//           <button type="submit" className="btn movix-btn w-100">
//             Create Account
//           </button>
//         </form>

//         <p className="text-center mt-4 mb-0 auth-footer">
//           Already have an account?{" "}
//           <Link to="/login">Login</Link>
//         </p>
//       </div>
//     </section>
//   );
// }

// export default Signup;
