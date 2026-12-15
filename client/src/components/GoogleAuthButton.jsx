import { useState } from "react";

import {
    GoogleLogin
} from "@react-oauth/google";

import {
    useNavigate
} from "react-router-dom";

import {
    LoaderCircle
} from "lucide-react";

import {
    googleLogin
} from "../services/auth";

import "../styles/verification.css";

export default function GoogleAuthButton({
    onError,
    disabled = false
}) {

    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);

    async function handleSuccess(response) {

        if (loading || disabled) return;

        onError?.("");

        setLoading(true);

        try {

            if (!response.credential) {

                throw new Error(
                    "Google credential was not received."
                );
            }

            await googleLogin(response.credential);

            navigate("/dashboard", {
                replace: true
            });

        } catch (error) {

            onError?.(error.message);

        } finally {

            setLoading(false);
        }
    }

    if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) {
        return null;
    }

    return (

        <div className="sv-auth-google">

            {loading ? (

                <div className="sv-auth-google-loading">

                    <LoaderCircle
                        size={19}
                        className="sv-auth-spinner"
                    />

                    Connecting with Google...

                </div>

            ) : (

                <div
                    className={
                        disabled
                            ? "sv-auth-google-disabled"
                            : ""
                    }
                    inert={disabled ? true : undefined}
                >

                    <GoogleLogin

                        onSuccess={handleSuccess}

                        onError={() => {
                            onError?.(
                                "Google sign-in failed. Please try again."
                            );
                        }}

                        theme="outline"

                        size="large"

                        text="continue_with"

                        shape="rectangular"

                        logo_alignment="left"

                        useOneTap={false}
                    />

                </div>
            )}

            <div className="sv-auth-divider">

                <span />

                <p>or continue with email</p>

                <span />

            </div>

        </div>
    );
}