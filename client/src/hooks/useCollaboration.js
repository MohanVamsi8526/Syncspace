import {
    useEffect,
    useState,
    useRef,
    useCallback
} from "react";

import { io } from "socket.io-client";
import * as Y from "yjs";

import { getToken } from "../services/auth";

const SOCKET_URL =
    import.meta.env.VITE_SOCKET_URL ||
    "http://localhost:5000";

const REMOTE_ORIGIN = "remote";

export default function useCollaboration(documentId) {

    const [ydoc, setYdoc] = useState(null);
    const [ready, setReady] = useState(false);
    const [connected, setConnected] = useState(false);
    const [status, setStatus] = useState("connecting");
    const [presence, setPresence] = useState(0);
    const [error, setError] = useState("");

    const flushRef = useRef(null);
    const pendingRef = useRef(false);

    const flush = useCallback(() => {
        return flushRef.current?.() ||
            Promise.resolve(false);
    }, []);

    useEffect(() => {

        const doc = new Y.Doc();

        let active = true;
        let joined = false;
        let dirty = false;
        let inFlight = null;
        let timer = null;

        setYdoc(doc);
        setReady(false);
        setConnected(false);
        setStatus("connecting");
        setPresence(0);
        setError("");

        const socket = io(SOCKET_URL, {
            autoConnect: false,

            auth: {
                token: getToken()
            },

            reconnection: true
        });

        function scheduleFlush() {

            clearTimeout(timer);

            timer = setTimeout(() => {
                flushChanges();
            }, 500);
        }

        async function flushChanges() {

            clearTimeout(timer);

            if (!active) {
                return false;
            }

            if (inFlight) {
                const success = await inFlight;

                if (!success) return false;

                return flushChanges();
            }

            if (!dirty) {
                return true;
            }

            if (!joined || !socket.connected) {
                return false;
            }

            dirty = false;

            setStatus("saving");

            const operation = new Promise((resolve) => {

                socket.timeout(10000).emit(
                    "document:update",

                    {
                        documentId,

                        update:
                            Y.encodeStateAsUpdate(doc)
                    },

                    (err, response) => {

                        if (!active) {
                            resolve(false);
                            return;
                        }

                        if (err || !response?.success) {

                            dirty = true;
                            pendingRef.current = true;

                            setStatus("error");

                            setError(
                                response?.message ||
                                "Unable to save changes"
                            );

                            resolve(false);
                            return;
                        }

                        pendingRef.current = dirty;

                        setStatus(
                            dirty ? "unsaved" : "saved"
                        );

                        setError("");

                        resolve(true);
                    }
                );
            });

            inFlight = operation;

            const success = await operation;

            if (inFlight === operation) {
                inFlight = null;
            }

            if (dirty && success && active) {
                scheduleFlush();
            }

            return success && !dirty;
        }

        flushRef.current = flushChanges;

        // Detect local document changes

        function handleLocalUpdate(update, origin) {

            if (origin === REMOTE_ORIGIN) {
                return;
            }

            dirty = true;
            pendingRef.current = true;

            if (active) {
                setStatus("unsaved");
            }

            if (joined && socket.connected) {
                scheduleFlush();
            }
        }

        doc.on("update", handleLocalUpdate);

        // Connect to the server

        socket.on("connect", () => {

            if (!active) return;

            setStatus("connecting");

            socket.timeout(10000).emit(
                "document:join",

                { documentId },

                (err, response) => {

                    if (!active) return;

                    if (err || !response?.success) {

                        setError(
                            response?.message ||
                            "Unable to join document"
                        );

                        setStatus("error");
                        setConnected(false);

                        return;
                    }

                    try {

                        Y.applyUpdate(
                            doc,
                            new Uint8Array(response.state),
                            REMOTE_ORIGIN
                        );

                        joined = true;

                        setConnected(true);
                        setReady(true);
                        setError("");

                        setStatus(
                            dirty ? "unsaved" : "saved"
                        );

                        if (dirty) {
                            flushChanges();
                        }

                    } catch (err) {

                        setStatus("error");
                        setError(err.message);
                    }
                }
            );
        });

        // Receive updates from other editing sessions

        socket.on(
            "document:update",

            ({ documentId: incomingId, update }) => {

                if (
                    !active ||
                    incomingId !== documentId
                ) {
                    return;
                }

                try {

                    Y.applyUpdate(
                        doc,
                        new Uint8Array(update),
                        REMOTE_ORIGIN
                    );

                } catch (err) {

                    setStatus("error");
                    setError(err.message);
                }
            }
        );

        // Online presence

        socket.on(
            "document:presence",

            ({ count }) => {

                if (active) {
                    setPresence(count);
                }
            }
        );

        // Handle disconnection

        socket.on("disconnect", () => {

            joined = false;

            if (active) {

                setConnected(false);
                setPresence(0);
                setStatus("offline");
            }
        });

        // Handle authentication and connection errors

        socket.on("connect_error", (err) => {

            if (active) {

                setConnected(false);
                setStatus("error");
                setError(err.message);
            }
        });

        // Warn before closing with unsaved changes

        function beforeUnload(event) {

            if (pendingRef.current) {

                event.preventDefault();
                event.returnValue = "";
            }
        }

        window.addEventListener(
            "beforeunload",
            beforeUnload
        );

        socket.connect();

        // Cleanup

        return () => {

            active = false;

            clearTimeout(timer);

            socket.emit(
                "document:leave",
                { documentId }
            );

            socket.disconnect();

            doc.off("update", handleLocalUpdate);

            window.removeEventListener(
                "beforeunload",
                beforeUnload
            );

            flushRef.current = null;
            pendingRef.current = false;

            doc.destroy();
        };

    }, [documentId]);

    return {
        ydoc,
        ready,
        connected,
        status,
        presence,
        error,
        flush
    };
}