import { useState } from "react";

import {
    Link,
    useNavigate
} from "react-router-dom";

import {
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

import AuthLayout from "../components/AuthLayout";

import GoogleAuthButton from "../components/GoogleAuthButton";

import { login } from "../services/auth";

import "../styles/auth.css";

export default function Login() {

    const navigate = useNavigate();

    const [email, setEmail] = useState("");

    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] =
        useState(false);

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    async function handleSubmit(event) {

        event.preventDefault();

        setError("");
        setLoading(true);

        try {

            await login(
                email.trim(),
                password
            );

            navigate("/dashboard", {
                replace: true
            });

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);
        }
    }

    return (

        <AuthLayout>

            <div className="sa-form-heading">

                <span>WELCOME TO SYNCSPACE</span>

                <h1>Welcome back.</h1>

                <p>Your workspace is waiting for you.</p>

            </div>

            {error && (

                <div
                    className="sa-error"
                    role="alert"
                >

                    <AlertCircle size={19} />

                    {error}

                </div>
            )}

            <form
                className="sa-form"
                onSubmit={handleSubmit}
            >

                <div className="sa-field">

                    <label htmlFor="email">

                        Email address

                    </label>

                    <div className="sa-input">

                        <Mail size={21} />

                        <input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={event =>
                                setEmail(event.target.value)
                            }
                            autoComplete="email"
                            maxLength={254}
                            required
                        />

                    </div>

                </div>

                <div className="sa-field">

                    <label htmlFor="password">

                        Password

                    </label>

                    <div className="sa-input">

                        <LockKeyhole size={21} />

                        <input
                            id="password"

                            type={
                                showPassword
                                    ? "text"
                                    : "password"
                            }

                            placeholder="Enter your password"

                            value={password}

                            onChange={event =>
                                setPassword(event.target.value)
                            }

                            autoComplete="current-password"

                            required
                        />

                        <button
                            type="button"
                            className="sa-password-toggle"

                            aria-label={
                                showPassword
                                    ? "Hide password"
                                    : "Show password"
                            }

                            onClick={() =>
                                setShowPassword(!showPassword)
                            }
                        >

                            {showPassword
                                ? <EyeOff size={20} />
                                : <Eye size={20} />
                            }

                        </button>

                    </div>

                </div>

                <button
                    className="sa-submit"
                    type="submit"
                    disabled={loading}
                >

                    {loading ? (

                        <>

                            <LoaderCircle
                                className="sa-spinner"
                                size={22}
                            />

                            Logging in...

                        </>

                    ) : (

                        <>

                            Log in to your workspace

                            <ArrowRight size={22} />

                        </>
                    )}

                </button>

            </form>

            <GoogleAuthButton
                onError={setError}
                disabled={loading}
            />

            <p className="sa-switch">

                New to SyncSpace?{" "}

                <Link to="/register">

                    Create an account

                </Link>

            </p>

        </AuthLayout>
    );
}