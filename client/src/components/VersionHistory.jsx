import {
    useEffect,
    useState,
    useRef
} from "react";

import {
    useEditor,
    EditorContent
} from "@tiptap/react";

import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";

import {
    History,
    X,
    Plus,
    Clock3,
    RotateCcw,
    LoaderCircle,
    FileText,
    ShieldCheck,
    CheckCircle2,
    AlertCircle,
    Bookmark
} from "lucide-react";

import {
    getVersions,
    getVersion,
    createVersion,
    restoreVersion
} from "../services/versions";

import "../styles/versions.css";

function formatDate(date) {
    return new Date(date).toLocaleString(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit"
        }
    );
}

// READ-ONLY DOCUMENT PREVIEW

function VersionPreview({ version }) {

    const editor = useEditor({

        editable: false,

        extensions: [
            StarterKit,

            TextAlign.configure({
                types: ["heading", "paragraph"]
            })
        ],

        content: version.content,

        editorProps: {
            attributes: {
                class: "sv-preview-content"
            }
        }

    }, [version._id]);

    return (
        <EditorContent editor={editor} />
    );
}

export default function VersionHistory({
    documentId,
    onClose,
    onBeforeAction
}) {
    const [versions, setVersions] = useState([]);
    const [selected, setSelected] = useState(null);
    const [label, setLabel] = useState("");

    const [loading, setLoading] = useState(true);
    const [previewLoading, setPreviewLoading] =
        useState(false);

    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const previewRequest = useRef(0);

    async function loadVersions() {
        try {
            const data =
                await getVersions(documentId);

            setVersions(data);

        } catch (err) {
            setError(err.message);

        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadVersions();
    }, [documentId]);

    useEffect(() => {

        function handleKey(event) {
            if (event.key === "Escape" && !busy) {
                onClose();
            }
        }

        window.addEventListener(
            "keydown",
            handleKey
        );

        return () => {
            window.removeEventListener(
                "keydown",
                handleKey
            );
        };

    }, [onClose, busy]);

    async function ensureSaved() {
        if (onBeforeAction) {
            const saved = await onBeforeAction();

            if (!saved) {
                throw new Error(
                    "Save your current changes first."
                );
            }
        }
    }

    // CREATE CHECKPOINT

    async function handleCreate(event) {
        event.preventDefault();

        setBusy(true);
        setError("");
        setMessage("");

        try {
            await ensureSaved();

            await createVersion(
                documentId,
                label.trim() || "Manual checkpoint"
            );

            setLabel("");

            setMessage(
                "Checkpoint created successfully."
            );

            await loadVersions();

        } catch (err) {
            setError(err.message);

        } finally {
            setBusy(false);
        }
    }

    // PREVIEW VERSION

    async function handlePreview(versionId) {

        const requestId =
            ++previewRequest.current;

        setPreviewLoading(true);
        setError("");
        setSelected(null);

        try {
            const data = await getVersion(
                documentId,
                versionId
            );

            if (
                requestId === previewRequest.current
            ) {
                setSelected(data);
            }

        } catch (err) {
            if (
                requestId === previewRequest.current
            ) {
                setError(err.message);
            }

        } finally {
            if (
                requestId === previewRequest.current
            ) {
                setPreviewLoading(false);
            }
        }
    }

    // RESTORE VERSION

    async function handleRestore() {
        if (!selected) return;

        const confirmed = window.confirm(
            "Restore this version? Current saved content will be preserved as a backup. Ask collaborators to pause editing first."
        );

        if (!confirmed) return;

        setBusy(true);
        setError("");
        setMessage("");

        try {
            await ensureSaved();

            await restoreVersion(
                documentId,
                selected._id
            );

            setMessage(
                "Version restored. Your previous content is safely backed up."
            );

            setSelected(null);

            await loadVersions();

        } catch (err) {
            setError(err.message);

        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="sv-overlay">

            <section
                className="sv-modal"
                role="dialog"
                aria-modal="true"
                aria-label="Document Time Machine"
            >

                {/* HEADER */}

                <header className="sv-header">

                    <div className="sv-heading">

                        <div className="sv-heading-icon">
                            <History size={25} />
                        </div>

                        <div>
                            <h2>Document Time Machine</h2>

                            <p>
                                Every saved idea has a history.
                            </p>
                        </div>

                    </div>

                    <button
                        className="sv-close"
                        onClick={onClose}
                        disabled={busy}
                        aria-label="Close version history"
                    >
                        <X size={24} />
                    </button>

                </header>

                {/* NOTIFICATIONS */}

                {error && (
                    <div className="sv-error">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                {message && (
                    <div className="sv-success">
                        <CheckCircle2 size={18} />
                        {message}
                    </div>
                )}

                <div className="sv-body">

                    {/* VERSION PREVIEW */}

                    <main className="sv-preview">

                        {previewLoading ? (

                            <div className="sv-empty">
                                <LoaderCircle
                                    size={35}
                                    className="sv-spinner"
                                />

                                <p>Loading version...</p>
                            </div>

                        ) : selected ? (

                            <>
                                <div className="sv-preview-header">

                                    <span>
                                        Historical preview
                                    </span>

                                    <span>
                                        Read only
                                    </span>

                                </div>

                                <article className="sv-paper">

                                    <div className="sv-paper-date">
                                        <Clock3 size={15} />

                                        {formatDate(
                                            selected.createdAt
                                        )}
                                    </div>

                                    <h2>
                                        {selected.title}
                                    </h2>

                                    <VersionPreview
                                        key={selected._id}
                                        version={selected}
                                    />

                                </article>
                            </>

                        ) : (

                            <div className="sv-empty">

                                <div className="sv-empty-icon">
                                    <History size={44} />
                                </div>

                                <h3>
                                    Revisit your ideas.
                                </h3>

                                <p>
                                    Select a saved version from
                                    the timeline to preview
                                    your document.
                                </p>

                            </div>
                        )}

                    </main>

                    {/* HISTORY SIDEBAR */}

                    <aside className="sv-sidebar">

                        <div className="sv-sidebar-heading">

                            <h3>Version history</h3>

                            <span>
                                {versions.length} shown
                            </span>

                        </div>

                        <form
                            className="sv-checkpoint-form"
                            onSubmit={handleCreate}
                        >

                            <label htmlFor="checkpoint-name">
                                Create a checkpoint
                            </label>

                            <input
                                id="checkpoint-name"
                                value={label}
                                onChange={e =>
                                    setLabel(e.target.value)
                                }
                                maxLength={150}
                                placeholder="e.g. Before final changes"
                            />

                            <button
                                className="sv-primary"
                                type="submit"
                                disabled={busy}
                            >
                                {busy
                                    ? (
                                        <LoaderCircle
                                            size={17}
                                            className="sv-spinner"
                                        />
                                    )
                                    : <Plus size={18} />
                                }

                                Save checkpoint
                            </button>

                        </form>

                        <div className="sv-auto-note">

                            <ShieldCheck size={18} />

                            <span>
                                Automatic snapshots protect
                                your saved work.
                            </span>

                        </div>

                        <div className="sv-timeline">

                            {loading && (
                                <div className="sv-list-loading">
                                    <LoaderCircle
                                        size={23}
                                        className="sv-spinner"
                                    />
                                </div>
                            )}

                            {!loading &&
                             versions.length === 0 && (

                                <div className="sv-no-versions">
                                    <FileText size={25} />

                                    <p>
                                        No versions yet.
                                        Create your first
                                        checkpoint.
                                    </p>
                                </div>
                            )}

                            {versions.map(version => (

                                <button
                                    key={version._id}
                                    disabled={busy}
                                    className={
                                        `sv-version ${
                                            selected?._id ===
                                            version._id
                                                ? "selected"
                                                : ""
                                        }`
                                    }

                                    onClick={() =>
                                        handlePreview(
                                            version._id
                                        )
                                    }
                                >

                                    <div className="sv-version-icon">

                                        {version.type === "manual"

                                            ? <Bookmark size={18} />

                                            : version.type === "backup"

                                            ? <ShieldCheck size={18} />

                                            : <Clock3 size={18} />
                                        }

                                    </div>

                                    <div className="sv-version-info">

                                        <strong>
                                            {version.label}
                                        </strong>

                                        <span>
                                            {formatDate(
                                                version.createdAt
                                            )}
                                        </span>

                                        <small>
                                            {version.createdBy?.name ||
                                                "Unknown user"}
                                        </small>

                                        <span className="sv-type">
                                            {version.type}
                                        </span>

                                    </div>

                                </button>
                            ))}

                        </div>

                        <button
                            className="sv-restore"
                            disabled={
                                !selected ||
                                busy ||
                                previewLoading
                            }
                            onClick={handleRestore}
                        >

                            <RotateCcw size={18} />

                            Restore selected version

                        </button>

                        <p className="sv-restore-note">
                            Restoring creates a backup of
                            your current document content.
                        </p>

                    </aside>

                </div>

            </section>

        </div>
    );
}