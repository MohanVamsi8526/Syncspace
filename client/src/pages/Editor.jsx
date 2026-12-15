import {
    useEffect,
    useState,
    useRef,
    useCallback
} from "react";

import {
    useNavigate,
    useParams
} from "react-router-dom";

import {
    useEditor,
    EditorContent,
    useEditorState
} from "@tiptap/react";

import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import CharacterCount from "@tiptap/extension-character-count";
import Collaboration from "@tiptap/extension-collaboration";

import {
    ArrowLeft,
    CloudUpload,
    Check,
    LoaderCircle,
    AlertCircle,
    FileText,
    Wifi,
    WifiOff,
    Users,
    Eye,
    History,
    Sparkles
} from "lucide-react";

import EditorToolbar from "../components/EditorToolbar";
import ShareModal from "../components/ShareModal";
import VersionHistory from "../components/VersionHistory";
import AIAssistant from "../components/AIAssistant";

import useCollaboration from "../hooks/useCollaboration";

import {
    getDocument,
    updateDocument
} from "../services/documents";

import { getUser } from "../services/auth";

import "../styles/editor.css";
import "../styles/sharing.css";
import "../styles/versions.css";
import "../styles/ai.css";

function CollaborativeEditor({
    document,
    collaboration
}) {
    const navigate = useNavigate();
    const user = getUser();

    const [showShare, setShowShare] = useState(false);
    const [showHistory, setShowHistory] = useState(false);
    const [showAI, setShowAI] = useState(false);

    const [title, setTitle] = useState(document.title);
    const [titleStatus, setTitleStatus] = useState("saved");
    const [titleError, setTitleError] = useState("");

    const titleRef = useRef(document.title);
    const savedTitleRef = useRef(document.title);
    const titleQueue = useRef(Promise.resolve());

    const isOwner = document.permission === "owner";

    const canEdit =
        isOwner || document.permission === "editor";

    const {
        ydoc,
        connected,
        status,
        presence,
        error,
        flush
    } = collaboration;

    const modalOpen =
        showHistory || showAI || showShare;

    // TipTap editor

    const editor = useEditor({

        editable: canEdit && !modalOpen,

        extensions: [

            StarterKit.configure({
                undoRedo: false
            }),

            Placeholder.configure({
                placeholder:
                    "Start writing something great..."
            }),

            TextAlign.configure({
                types: ["heading", "paragraph"]
            }),

            CharacterCount,

            Collaboration.configure({
                document: ydoc,
                field: "default"
            })
        ],

        editorProps: {
            attributes: {
                class: "se-prosemirror",
                spellcheck: "true"
            }
        }

    }, [ydoc]);

    useEffect(() => {
        if (editor) {
            editor.setEditable(
                canEdit && !modalOpen
            );
        }
    }, [editor, canEdit, modalOpen]);

    const counts = useEditorState({
        editor,

        selector: ({ editor }) => ({
            words:
                editor?.storage.characterCount.words()
                || 0,

            characters:
                editor?.storage.characterCount.characters()
                || 0
        })
    });

    // Title autosave

    const saveTitle = useCallback(() => {

        if (!isOwner) {
            return Promise.resolve(true);
        }

        const run = async () => {

            const value =
                titleRef.current.trim() ||
                "Untitled document";

            if (value === savedTitleRef.current) {
                setTitleStatus("saved");
                return true;
            }

            setTitleStatus("saving");

            try {

                await updateDocument(
                    document._id,
                    { title: value }
                );

                savedTitleRef.current = value;

                setTitleStatus(
                    (
                        titleRef.current.trim() ||
                        "Untitled document"
                    ) === value
                        ? "saved"
                        : "unsaved"
                );

                setTitleError("");

                return true;

            } catch (err) {

                setTitleStatus("error");
                setTitleError(err.message);

                return false;
            }
        };

        const next = titleQueue.current.then(run);

        titleQueue.current =
            next.catch(() => false);

        return next;

    }, [document._id, isOwner]);

    function handleTitleChange(event) {

        if (!isOwner) return;

        const value = event.target.value;

        setTitle(value);
        titleRef.current = value;

        setTitleStatus("unsaved");
    }

    async function handleTitleBlur() {

        if (!isOwner) return;

        const value =
            titleRef.current.trim() ||
            "Untitled document";

        titleRef.current = value;

        setTitle(value);

        await saveTitle();
    }

    useEffect(() => {

        if (
            !isOwner ||
            title === savedTitleRef.current
        ) {
            return;
        }

        const timer = setTimeout(() => {
            saveTitle();
        }, 1000);

        return () => clearTimeout(timer);

    }, [title, saveTitle, isOwner]);

    // Save all changes

    const saveAll = useCallback(async () => {

        if (!canEdit) {
            return true;
        }

        const [contentSaved, titleSaved] =
            await Promise.all([
                flush(),
                saveTitle()
            ]);

        return contentSaved && titleSaved;

    }, [flush, saveTitle, canEdit]);

    // Back to dashboard

    async function handleBack() {

        if (!canEdit) {
            navigate("/dashboard");
            return;
        }

        const success = await saveAll();

        if (
            success &&
            (
                !isOwner ||
                (
                    titleRef.current.trim() ||
                    "Untitled document"
                ) === savedTitleRef.current
            )
        ) {

            navigate("/dashboard");

        } else {

            const leave = window.confirm(
                "Some changes may not be saved. Return to dashboard?"
            );

            if (leave) {
                navigate("/dashboard");
            }
        }
    }

    // Keyboard shortcuts

    useEffect(() => {

        function keyboard(event) {

            if (
                (event.ctrlKey || event.metaKey) &&
                event.key.toLowerCase() === "s"
            ) {

                event.preventDefault();

                if (canEdit) {
                    saveAll();
                }
            }
        }

        function beforeUnload(event) {

            const titleUnsaved =
                isOwner &&
                (
                    titleRef.current.trim() ||
                    "Untitled document"
                ) !== savedTitleRef.current;

            const contentUnsaved =
                canEdit &&
                ["unsaved", "saving", "error"]
                    .includes(status);

            if (titleUnsaved || contentUnsaved) {

                event.preventDefault();
                event.returnValue = "";
            }
        }

        window.addEventListener(
            "keydown",
            keyboard
        );

        window.addEventListener(
            "beforeunload",
            beforeUnload
        );

        return () => {

            window.removeEventListener(
                "keydown",
                keyboard
            );

            window.removeEventListener(
                "beforeunload",
                beforeUnload
            );
        };

    }, [saveAll, canEdit, isOwner, status]);

    // User initials

    const initials = (user?.name || "User")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map(word => word[0].toUpperCase())
        .join("");

    // Save status

    const combinedStatus =
        status === "error" ||
        titleStatus === "error"

            ? "error"

            : !connected

            ? "offline"

            : status === "saving" ||
              titleStatus === "saving"

            ? "saving"

            : status === "unsaved" ||
              titleStatus === "unsaved"

            ? "unsaved"

            : "saved";

    const statusLabels = {
        saved: "All changes saved",
        unsaved: "Unsaved changes",
        saving: "Saving changes...",
        offline: "Connection interrupted",
        error: "Unable to save — retry"
    };

    const statusText =
        !canEdit && connected
            ? "Read-only document"
            : statusLabels[combinedStatus];

    return (

        <main className="se-layout">

            <header className="se-header">

                <div className="se-header-left">

                    <button
                        className="se-back-button"
                        onClick={handleBack}
                        title="Back to dashboard"
                        aria-label="Back to dashboard"
                    >
                        <ArrowLeft size={23} />
                    </button>

                    <div className="se-document-icon">
                        <FileText size={23} />
                    </div>

                    <div className="se-document-details">

                        <input
                            className="se-title-input"
                            value={title}
                            maxLength={150}
                            readOnly={!isOwner || modalOpen}
                            placeholder="Untitled document"
                            aria-label="Document title"
                            onChange={handleTitleChange}
                            onBlur={handleTitleBlur}
                        />

                        <div
                            className={`se-save-status ${combinedStatus}`}
                            role="status"
                        >

                            {combinedStatus === "saved"
                                ? <Check size={15} />
                                : <CloudUpload size={15} />
                            }

                            {statusText}

                        </div>

                    </div>

                </div>

                <div className="se-header-right">

                    <div
                        className={`se-live-indicator ${
                            connected ? "online" : "offline"
                        }`}
                    >

                        {connected
                            ? <Wifi size={17} />
                            : <WifiOff size={17} />
                        }

                        <span>
                            {connected ? "Live" : "Offline"}
                        </span>

                    </div>

                    <div className="se-presence">

                        <Users size={19} />

                        <span>
                            {presence} online
                        </span>

                    </div>

                    <div
                        className="se-avatar"
                        title={user?.name || "User"}
                    >
                        {initials}
                    </div>

                    {/* AI assistant */}

                    <button
                        className="se-ai-button"
                        onClick={() => setShowAI(true)}
                        title="SyncSpace AI Assistant"
                    >

                        <Sparkles size={18} />

                        SyncSpace AI

                    </button>

                    {/* Time Machine */}

                    {isOwner && (

                        <button
                            className="se-history-button"
                            onClick={() => setShowHistory(true)}
                            title="Document Time Machine"
                        >

                            <History size={18} />

                            History

                        </button>
                    )}

                    {/* Share */}

                    {isOwner && (

                        <button
                            className="se-share-button"
                            onClick={() => setShowShare(true)}
                        >

                            <Users size={18} />

                            Share

                        </button>
                    )}

                    {!canEdit && (

                        <span className="se-viewer-label">

                            <Eye size={16} />

                            View only

                        </span>
                    )}

                    {canEdit && (

                        <button
                            className="se-save-button"
                            onClick={saveAll}
                            disabled={
                                !connected ||
                                combinedStatus === "saving"
                            }
                        >

                            {combinedStatus === "saving"

                                ? (
                                    <LoaderCircle
                                        size={18}
                                        className="se-spinner"
                                    />
                                )

                                : <CloudUpload size={18} />
                            }

                            Save now

                        </button>
                    )}

                </div>

            </header>

            {/* Toolbar */}

            {canEdit && !modalOpen && (
                <EditorToolbar editor={editor} />
            )}

            {/* Errors */}

            {(error || titleError) && (

                <div
                    className="se-error-banner"
                    role="alert"
                >

                    <AlertCircle size={19} />

                    <span>
                        {error || titleError}
                    </span>

                    {canEdit && connected && (

                        <button onClick={saveAll}>
                            Retry
                        </button>
                    )}

                </div>
            )}

            {!connected && (

                <div className="se-offline-banner">

                    <WifiOff size={17} />

                    Connection interrupted.
                    Reopen the document if the connection
                    does not recover.

                </div>
            )}

            {/* Document content */}

            <section className="se-workspace">

                <div className="se-paper">

                    <EditorContent editor={editor} />

                </div>

            </section>

            {/* Footer */}

            <footer className="se-footer">

                <div className="se-counts">

                    <span>
                        {counts?.words || 0} words
                    </span>

                    <span>·</span>

                    <span>
                        {counts?.characters || 0} characters
                    </span>

                </div>

                <div
                    className={`se-footer-status ${combinedStatus}`}
                >

                    <span className="se-status-dot" />

                    {statusText}

                </div>

            </footer>

            {/* Share modal */}

            {showShare && isOwner && (

                <ShareModal
                    documentId={document._id}
                    onClose={() => setShowShare(false)}
                />
            )}

            {/* Version history */}

            {showHistory && isOwner && (

                <VersionHistory
                    documentId={document._id}
                    onClose={() => setShowHistory(false)}
                    onBeforeAction={saveAll}
                />
            )}

            {/* AI assistant */}

            {showAI && (

                <AIAssistant
                    documentId={document._id}
                    onClose={() => setShowAI(false)}
                    onBeforeAction={saveAll}
                />
            )}

        </main>
    );
}

// Collaboration session

function CollaborationSession({ document }) {

    const collaboration =
        useCollaboration(document._id);

    const navigate = useNavigate();

    if (!collaboration.ready) {

        return (

            <div className="se-loading-screen">

                {collaboration.error ? (

                    <>

                        <AlertCircle size={42} />

                        <h2>Unable to connect</h2>

                        <p>
                            {collaboration.error}
                        </p>

                        <button
                            className="se-save-button"
                            onClick={() => navigate("/dashboard")}
                        >

                            <ArrowLeft size={18} />

                            Back to dashboard

                        </button>

                    </>

                ) : (

                    <>

                        <LoaderCircle
                            size={42}
                            className="se-spinner"
                        />

                        <h2>
                            Connecting to your workspace...
                        </h2>

                        <p>Synchronizing document</p>

                    </>
                )}

            </div>
        );
    }

    return (

        <CollaborativeEditor
            document={document}
            collaboration={collaboration}
        />
    );
}

// Main editor page

export default function Editor() {

    const { id } = useParams();

    const navigate = useNavigate();

    const [document, setDocument] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        let active = true;

        setLoading(true);
        setDocument(null);
        setError("");

        getDocument(id)

            .then(data => {
                if (active) {
                    setDocument(data);
                }
            })

            .catch(err => {
                if (active) {
                    setError(err.message);
                }
            })

            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
        };

    }, [id]);

    if (loading) {

        return (

            <div className="se-loading-screen">

                <LoaderCircle
                    size={42}
                    className="se-spinner"
                />

                <h2>Opening your document...</h2>

            </div>
        );
    }

    if (error || !document) {

        return (

            <div className="se-loading-screen">

                <AlertCircle size={42} />

                <h2>Unable to open document</h2>

                <p>
                    {error || "Document not found"}
                </p>

                <button
                    className="se-save-button"
                    onClick={() => navigate("/dashboard")}
                >

                    <ArrowLeft size={18} />

                    Back to dashboard

                </button>

            </div>
        );
    }

    return (

        <CollaborationSession
            key={id}
            document={document}
        />
    );
}