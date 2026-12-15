import { useState } from "react";

import {
    Link,
    useNavigate
} from "react-router-dom";

import {
    UserRound,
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

import { register } from "../services/auth";

import "../styles/auth.css";

export default function Register() {

    const navigate = useNavigate();

    const [name, setName] = useState("");

    const [email, setEmail] = useState("");

    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] =
        useState(false);

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    async function handleSubmit(event) {

        event.preventDefault();

        setError("");

        if (!name.trim()) {

            setError("Please enter your name.");

            return;
        }

        if (password.length < 8) {

            setError(
                "Password must contain at least 8 characters."
            );

            return;
        }

        if (
            new TextEncoder().encode(password).length > 72
        ) {
            setError(
                "Password must not exceed 72 bytes."
            );

            return;
        }

        setLoading(true);

        try {

            await register(
                name.trim(),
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

                <span>YOUR IDEAS START HERE</span>

                <h1>Make space for ideas.</h1>

                <p>Create your free SyncSpace account.</p>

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

                    <label htmlFor="name">

                        Full name

                    </label>

                    <div className="sa-input">

                        <UserRound size={21} />

                        <input
                            id="name"
                            type="text"
                            placeholder="Enter your full name"
                            value={name}
                            onChange={event =>
                                setName(event.target.value)
                            }
                            autoComplete="name"
                            maxLength={100}
                            required
                        />

                    </div>

                </div>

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

                            placeholder="Create a strong password"

                            value={password}

                            onChange={event =>
                                setPassword(event.target.value)
                            }

                            autoComplete="new-password"

                            minLength={8}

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

                    <small className="sa-hint">

                        Use at least 8 characters.

                    </small>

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

                            Creating your workspace...

                        </>

                    ) : (

                        <>

                            Create your workspace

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

                Already have an account?{" "}

                <Link to="/login">

                    Log in

                </Link>

            </p>

        </AuthLayout>
    );  
}