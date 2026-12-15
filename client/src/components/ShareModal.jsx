import { useEffect, useState } from "react";

import {
    X,
    Users,
    Link2,
    Trash2,
    LoaderCircle
} from "lucide-react";

import {
    shareDocument,
    getCollaborators,
    removeCollaborator
} from "../services/sharing";

import "../styles/sharing.css";

export default function ShareModal({
    documentId,
    onClose
}) {
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("editor");
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    async function loadMembers() {
        try {
            const data =
                await getCollaborators(documentId);

            setMembers(data);
        } catch (err) {
            setError(err.message);
        }
    }

    useEffect(() => {
        loadMembers();
    }, [documentId]);

    async function handleShare(event) {
        event.preventDefault();

        setLoading(true);
        setError("");
        setMessage("");

        try {
            await shareDocument(
                documentId,
                email,
                role
            );

            setEmail("");
            setMessage("Document shared successfully");

            await loadMembers();

        } catch (err) {
            setError(err.message);

        } finally {
            setLoading(false);
        }
    }

    async function handleRemove(userId) {
        try {
            setError("");
            setMessage("");

            await removeCollaborator(
                documentId,
                userId
            );

            await loadMembers();

            setMessage("Access removed");

        } catch (err) {
            setError(err.message);
        }
    }

    async function copyLink() {
        try {
            await navigator.clipboard.writeText(
                window.location.href
            );

            setMessage("Link copied to clipboard");

        } catch {
            setError("Unable to copy link");
        }
    }

    return (
        <div className="ss-overlay">
            <div
                className="ss-modal"
                role="dialog"
                aria-modal="true"
                aria-label="Share document"
            >
                <div className="ss-header">
                    <div className="ss-icon">
                        <Users size={24} />
                    </div>

                    <button
                        className="ss-close"
                        onClick={onClose}
                        aria-label="Close"
                    >
                        <X size={22} />
                    </button>
                </div>

                <h2>Share document</h2>

                <p className="ss-description">
                    Invite people to collaborate in your workspace.
                </p>

                <form onSubmit={handleShare}>
                    <label htmlFor="share-email">
                        Email address
                    </label>

                    <input
                        id="share-email"
                        type="email"
                        placeholder="name@example.com"
                        value={email}
                        onChange={e =>
                            setEmail(e.target.value)
                        }
                        required
                    />

                    <div className="ss-invite-row">
                        <select
                            aria-label="Permission"
                            value={role}
                            onChange={e =>
                                setRole(e.target.value)
                            }
                        >
                            <option value="editor">
                                Can edit
                            </option>

                            <option value="viewer">
                                Can view
                            </option>
                        </select>

                        <button
                            className="ss-primary"
                            disabled={loading}
                            type="submit"
                        >
                            {loading
                                ? <LoaderCircle size={18} />
                                : "Share document"
                            }
                        </button>
                    </div>
                </form>

                {error && (
                    <div className="ss-error">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="ss-success">
                        {message}
                    </div>
                )}

                <div className="ss-members">
                    <h3>People with access</h3>

                    {members.length === 0 && (
                        <p>No collaborators yet.</p>
                    )}

                    {members.map(member => (
                        member.user && (
                            <div
                                className="ss-member"
                                key={member.user._id}
                            >
                                <div className="ss-avatar">
                                    {member.user.name
                                        ?.charAt(0)
                                        .toUpperCase() || "U"}
                                </div>

                                <div className="ss-member-info">
                                    <strong>
                                        {member.user.name}
                                    </strong>

                                    <span>
                                        {member.user.email}
                                    </span>
                                </div>

                                <span className="ss-role">
                                    {member.role}
                                </span>

                                <button
                                    className="ss-remove"
                                    title="Remove access"
                                    aria-label="Remove access"
                                    onClick={() =>
                                        handleRemove(
                                            member.user._id
                                        )
                                    }
                                >
                                    <Trash2 size={17} />
                                </button>
                            </div>
                        )
                    ))}
                </div>

                <button
                    className="ss-copy"
                    onClick={copyLink}
                >
                    <Link2 size={18} />
                    Copy document link  
                </button>
            </div>
        </div>
    );
}