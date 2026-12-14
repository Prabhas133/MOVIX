
import { Navigate, useLocation } from "react-router-dom";

function ProtectedRoute({ children, allowedRole }) {
    const location = useLocation();

    let currentUser = null;
    let currentAdmin = null;

    try {
        currentUser = JSON.parse(
            localStorage.getItem("movix-current-user") || "null"
        );

        currentAdmin = JSON.parse(
            localStorage.getItem("movix-current-admin") || "null"
        );
    } catch {
        currentUser = null;
        currentAdmin = null;
    }

    if (allowedRole === "admin") {
        if (!currentAdmin) {
            return (
                <Navigate
                    to="/login"
                    replace
                    state={{ from: location, role: "admin" }}
                />
            );
        }

        return children;
    }

    if (allowedRole === "user") {
        if (!currentUser) {
            return (
                <Navigate
                    to="/login"
                    replace
                    state={{ from: location, role: "user" }}
                />
            );
        }

        return children;
    }

    return <Navigate to="/login" replace />;
}

export default ProtectedRoute;
