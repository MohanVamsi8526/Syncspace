import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import {
    MotionConfig
} from "framer-motion";

import {
    GoogleOAuthProvider
} from "@react-oauth/google";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Editor from "./pages/Editor";

import ProtectedRoute from "./components/ProtectedRoute";

import "./styles/landing.css";

function AppRoutes() {

    return (

        <MotionConfig reducedMotion="user">

            <BrowserRouter>

                <Routes>

                    <Route
                        path="/"
                        element={<Landing />}
                    />

                    <Route
                        path="/login"
                        element={<Login />}
                    />

                    <Route
                        path="/register"
                        element={<Register />}
                    />

                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute>
                                <Dashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/editor/:id"
                        element={
                            <ProtectedRoute>
                                <Editor />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/documents/:id"
                        element={
                            <ProtectedRoute>
                                <Editor />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />

                </Routes>

            </BrowserRouter>

        </MotionConfig>
    );
}

export default function App() {

    const googleClientId =
        import.meta.env.VITE_GOOGLE_CLIENT_ID;

    if (!googleClientId) {
        return <AppRoutes />;
    }

    return (

        <GoogleOAuthProvider clientId={googleClientId}>

            <AppRoutes />

        </GoogleOAuthProvider>
    );
}