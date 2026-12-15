import {
    useState,
    useEffect,
    useRef
} from "react";

import {
    Sparkles,
    X,
    FileText,
    Lightbulb,
    ListChecks,
    Copy,
    Check,
    LoaderCircle,
    AlertCircle,
    ArrowRight,
    Download,
    RotateCcw,
    ShieldCheck
} from "lucide-react";

import {
    generateAIInsights
} from "../services/ai";

import "../styles/ai.css";

const actions = [
    {
        id: "summarize",
        title: "Summarize document",
        description: "Get a concise overview of your document.",
        icon: FileText
    },

    {
        id: "takeaways",
        title: "Extract key takeaways",
        description: "Discover the most important insights.",
        icon: Lightbulb
    },

    {
        id: "actions",
        title: "Generate action items",
        description: "Turn discussions into actionable tasks.",
        icon: ListChecks
    }
];

export default function AIAssistant({
    documentId,
    onClose,
    onBeforeAction
}) {
    const [selected, setSelected] = useState("summarize");
    const [result, setResult] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [copied, setCopied] = useState(false);
    const [generatedAt, setGeneratedAt] = useState(null);

    const requestRef = useRef(null);
    const copyTimer = useRef(null);

    useEffect(() => {

        function handleEscape(event) {
            if (event.key === "Escape") {
                onClose();
            }
        }

        window.addEventListener(
            "keydown",
            handleEscape
        );

        return () => {
            window.removeEventListener(
                "keydown",
                handleEscape
            );
        };

    }, [onClose]);

    useEffect(() => {
        return () => {
            requestRef.current?.abort();
            clearTimeout(copyTimer.current);
        };
    }, []);

    async function handleGenerate(action) {

        requestRef.current?.abort();

        const controller = new AbortController();

        requestRef.current = controller;

        setSelected(action);
        setLoading(true);
        setError("");
        setResult("");
        setCopied(false);
        setGeneratedAt(null);

        try {

            if (onBeforeAction) {
                const saved = await onBeforeAction();

                if (!saved) {
                    throw new Error(
                        "Please save your document before using AI."
                    );
                }
            }

            if (controller.signal.aborted) return;

            const data = await generateAIInsights(
                documentId,
                action,
                controller.signal
            );

            if (controller.signal.aborted) return;

            setResult(data.result);
            setGeneratedAt(data.generatedAt);

        } catch (err) {

            if (!controller.signal.aborted) {
                setError(err.message);
            }

        } finally {

            if (!controller.signal.aborted) {
                setLoading(false);
            }
        }
    }

    async function handleCopy() {
        try {
            await navigator.clipboard.writeText(result);

            setCopied(true);

            clearTimeout(copyTimer.current);

            copyTimer.current = setTimeout(() => {
                setCopied(false);
            }, 2000);

        } catch {
            setError(
                "Unable to copy. Please copy the text manually."
            );
        }
    }

    function handleDownload() {

        const blob = new Blob(
            [result],
            { type: "text/plain;charset=utf-8" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = `syncspace-${selected}.txt`;

        document.body.appendChild(link);

        link.click();
        link.remove();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);
    }

    const selectedAction = actions.find(
        action => action.id === selected
    );

    return (
        <div className="sa-overlay">

            <aside
                className="sa-panel"
                role="dialog"
                aria-modal="true"
                aria-label="SyncSpace AI"
            >

                <header className="sa-header">

                    <div className="sa-brand">

                        <div className="sa-brand-icon">
                            <Sparkles size={25} />
                        </div>

                        <div>
                            <h2>SyncSpace AI</h2>
                            <p>Your intelligent workspace</p>
                        </div>

                    </div>

                    <button
                        className="sa-close"
                        onClick={onClose}
                        aria-label="Close AI assistant"
                    >
                        <X size={23} />
                    </button>

                </header>

                <div className="sa-body">

                    <section className="sa-intro">

                        <span className="sa-eyebrow">
                            YOUR DOCUMENT, SIMPLIFIED
                        </span>

                        <h3>
                            Less reading.
                            <br />
                            More understanding.
                        </h3>

                        <p>
                            Turn your documents into
                            meaningful insights with AI.
                        </p>

                    </section>

                    <p className="sa-privacy-note">
                        AI actions send your saved document
                        content to Groq for processing.
                        Avoid submitting confidential content
                        without permission.
                    </p>

                    <div className="sa-actions">

                        {actions.map(action => {

                            const Icon = action.icon;

                            return (
                                <button
                                    key={action.id}
                                    className={`sa-action ${
                                        selected === action.id
                                            ? "selected"
                                            : ""
                                    }`}
                                    disabled={loading}
                                    onClick={() =>
                                        handleGenerate(action.id)
                                    }
                                >

                                    <div className="sa-action-icon">
                                        <Icon size={21} />
                                    </div>

                                    <div className="sa-action-text">

                                        <strong>
                                            {action.title}
                                        </strong>

                                        <span>
                                            {action.description}
                                        </span>

                                    </div>

                                    <ArrowRight
                                        size={17}
                                        className="sa-action-arrow"
                                    />

                                </button>
                            );
                        })}

                    </div>

                    {error && (
                        <div
                            className="sa-error"
                            role="alert"
                        >
                            <AlertCircle size={19} />
                            <span>{error}</span>
                        </div>
                    )}

                    {loading && (
                        <div
                            className="sa-loading"
                            role="status"
                        >

                            <div className="sa-loading-icon">

                                <LoaderCircle
                                    size={30}
                                    className="sa-spinner"
                                />

                            </div>

                            <h4>
                                Understanding your document
                            </h4>

                            <p>
                                Generating meaningful insights...
                            </p>

                            <div className="sa-skeleton" />
                            <div className="sa-skeleton short" />
                            <div className="sa-skeleton" />

                        </div>
                    )}

                    {result && !loading && (

                        <section className="sa-result">

                            <div className="sa-result-header">

                                <div>

                                    <span className="sa-eyebrow">
                                        GENERATED INSIGHTS
                                    </span>

                                    <h4>
                                        {selectedAction?.title}
                                    </h4>

                                </div>

                                <Sparkles size={21} />

                            </div>

                            <div className="sa-result-text">
                                {result}
                            </div>

                            <div className="sa-result-actions">

                                <button onClick={handleCopy}>

                                    {copied
                                        ? <Check size={16} />
                                        : <Copy size={16} />
                                    }

                                    {copied ? "Copied!" : "Copy"}

                                </button>

                                <button onClick={handleDownload}>

                                    <Download size={16} />

                                    Download

                                </button>

                                <button
                                    onClick={() =>
                                        handleGenerate(selected)
                                    }
                                >

                                    <RotateCcw size={16} />

                                    Retry

                                </button>

                            </div>

                            {generatedAt && (

                                <span className="sa-generated-time">

                                    Generated at{" "}

                                    {new Date(
                                        generatedAt
                                    ).toLocaleTimeString(
                                        "en-IN",
                                        {
                                            hour: "numeric",
                                            minute: "2-digit"
                                        }
                                    )}

                                </span>
                            )}

                        </section>
                    )}

                    {!result && !loading && !error && (

                        <div className="sa-empty">

                            <Sparkles size={31} />

                            <h4>Ready when you are.</h4>

                            <p>
                                Choose an action above to
                                explore your document with AI.
                            </p>

                        </div>
                    )}

                </div>

                <footer className="sa-footer">

                    <div>

                        <ShieldCheck size={17} />

                        <span>
                            Permission-protected AI requests
                        </span>

                    </div>

                    <p>
                        AI-generated content may contain errors.
                        Always review insights for accuracy.
                    </p>

                </footer>

            </aside>

        </div>
    );
}