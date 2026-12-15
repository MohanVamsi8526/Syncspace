
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

import {
  getToken,
  getMe,
  logout,
} from "../services/auth";

export default function ProtectedRoute({ children }) {

  const [status, setStatus] = useState(
    getToken() ? "loading" : "unauthorized"
  );

  useEffect(() => {

    let active = true;

    async function verifyUser() {

      if (!getToken()) {
        setStatus("unauthorized");
        return;
      }

      try {
        const data = await getMe();

        if (!active) return;

        sessionStorage.setItem(
          "syncspace_user",
          JSON.stringify(data.user || data)
        );

        setStatus("authorized");

      } catch {
        if (!active) return;

        logout();
        setStatus("unauthorized");
      }
    }

    verifyUser();

    return () => {
      active = false;
    };

  }, []);

  if (status === "loading") {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#f6f8f3",
          color: "#45634b",
          fontSize: "20px",
        }}
      >
        Loading your workspace...
      </div>
    );
  }

  if (status === "unauthorized") {
    return <Navigate to="/login" replace />;
  }

  return children;
}
