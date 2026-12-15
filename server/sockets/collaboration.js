import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import * as Y from "yjs";

import { getSchema } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";

import {
    prosemirrorJSONToYDoc,
    yDocToProsemirrorJSON
} from "y-prosemirror";

import Document from "../models/Document.js";

import {
    createSnapshot,
    createAutomaticSnapshot
} from "../services/versionService.js";

const rooms = new Map();

const schema = getSchema([
    StarterKit.configure({
        undoRedo: false
    }),

    TextAlign.configure({
        types: ["heading", "paragraph"]
    })
]);

const EMPTY_DOCUMENT = {
    type: "doc",
    content: [{ type: "paragraph" }]
};

function getRoomName(id) {
    return `document:${id}`;
}

function accessFilter(id, userId, write = false) {
    const collaborator = {
        user: userId
    };

    if (write) {
        collaborator.role = "editor";
    }

    return {
        _id: id,

        $or: [
            { owner: userId },
            {
                collaborators: {
                    $elemMatch: collaborator
                }
            }
        ]
    };
}

async function canAccess(id, userId, write = false) {
    if (
        typeof id !== "string" ||
        !mongoose.isValidObjectId(id)
    ) {
        return false;
    }

    const document = await Document.exists(
        accessFilter(id, userId, write)
    );

    return Boolean(document);
}

// LOAD DOCUMENT INTO YJS

async function loadRoom(id) {
    const document = await Document.findById(id)
        .select("+yjsState");

    if (!document) {
        throw new Error("Document not found");
    }

    let ydoc;

    if (document.yjsState?.length) {
        ydoc = new Y.Doc();

        Y.applyUpdate(
            ydoc,
            new Uint8Array(document.yjsState)
        );

    } else {
        ydoc = prosemirrorJSONToYDoc(
            schema,
            document.content || EMPTY_DOCUMENT,
            "default"
        );

        await Document.updateOne(
            { _id: id },

            {
                $set: {
                    yjsState: Buffer.from(
                        Y.encodeStateAsUpdate(ydoc)
                    )
                }
            }
        );
    }

    return {
        ydoc,
        queue: Promise.resolve()
    };
}

async function getRoom(id) {
    id = String(id);

    if (!rooms.has(id)) {
        const promise = loadRoom(id);

        rooms.set(id, promise);

        promise.catch(() => {
            if (rooms.get(id) === promise) {
                rooms.delete(id);
            }
        });
    }

    return rooms.get(id);
}

function enqueue(room, task) {
    const operation = room.queue.then(task);

    room.queue = operation.catch(() => {});

    return operation;
}

// PRESENCE

function emitPresence(io, roomName) {
    const sockets =
        io.sockets.adapter.rooms.get(roomName);

    io.to(roomName).emit(
        "document:presence",
        {
            count: sockets?.size || 0
        }
    );
}

// TIME MACHINE RESTORATION

export async function restoreDocumentVersion(
    io,
    documentId,
    version,
    userId
) {
    documentId = String(documentId);

    const room = await getRoom(documentId);

    return enqueue(room, async () => {

        const owned = await Document.exists({
            _id: documentId,
            owner: userId
        });

        if (!owned) {
            throw new Error("Access denied");
        }

        const candidate = new Y.Doc();

        let source;

        try {
            // Preserve current CRDT history.

            Y.applyUpdate(
                candidate,
                Y.encodeStateAsUpdate(room.ydoc)
            );

            const previousVector =
                Y.encodeStateVector(candidate);

            // Convert old snapshot into Yjs format.

            source = prosemirrorJSONToYDoc(
                schema,
                version.content || EMPTY_DOCUMENT,
                "default"
            );

            const targetFragment =
                candidate.getXmlFragment("default");

            const sourceFragment =
                source.getXmlFragment("default");

            const restoredNodes =
                sourceFragment.toArray().map(
                    node => node.clone()
                );

            // Replace visible content as a Yjs transaction.

            candidate.transact(() => {

                if (targetFragment.length > 0) {
                    targetFragment.delete(
                        0,
                        targetFragment.length
                    );
                }

                if (restoredNodes.length > 0) {
                    targetFragment.insert(
                        0,
                        restoredNodes
                    );
                }
            });

            const restoredContent =
                yDocToProsemirrorJSON(
                    candidate,
                    "default"
                );

            schema.nodeFromJSON(
                restoredContent
            ).check();

            const update =
                Y.encodeStateAsUpdate(
                    candidate,
                    previousVector
                );

            // Save current version before restoring.

            await createSnapshot(
                documentId,
                userId,
                "Backup before restoration",
                "backup"
            );

            const result = await Document.updateOne(
                {
                    _id: documentId,
                    owner: userId
                },

                {
                    $set: {
                        content: restoredContent,

                        yjsState: Buffer.from(
                            Y.encodeStateAsUpdate(candidate)
                        )
                    }
                }
            );

            if (!result.matchedCount) {
                throw new Error("Restoration failed");
            }

            // Update active collaborative room.

            Y.applyUpdate(
                room.ydoc,
                update
            );

            // Broadcast restored content to everyone.

            if (io) {
                io.to(
                    getRoomName(documentId)
                ).emit(
                    "document:update",
                    {
                        documentId,
                        update
                    }
                );
            }

            // Save a checkpoint of restored content.

            try {
                await createSnapshot(
                    documentId,
                    userId,
                    `Restored: ${version.label}`.slice(0, 150),
                    "manual"
                );

            } catch (error) {
                console.error(
                    "Restored checkpoint failed:",
                    error.message
                );
            }

        } finally {
            candidate.destroy();

            if (source) {
                source.destroy();
            }
        }
    });
}

// SOCKET.IO COLLABORATION

export default function setupCollaboration(io) {

    // Authenticate socket.

    io.use((socket, next) => {
        try {
            const token =
                socket.handshake.auth?.token;

            if (!token) {
                return next(
                    new Error("Authentication required")
                );
            }

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            const userId =
                decoded.id ||
                decoded.userId ||
                decoded._id;

            if (!mongoose.isValidObjectId(userId)) {
                return next(
                    new Error("Invalid user identity")
                );
            }

            socket.data.userId = userId;

            next();

        } catch {
            next(
                new Error("Invalid or expired token")
            );
        }
    });

    io.on("connection", socket => {

        console.log(
            "Authenticated socket:",
            socket.id
        );

        // JOIN DOCUMENT

        socket.on(
            "document:join",
            async (payload, callback) => {

                const reply =
                    typeof callback === "function"
                        ? callback
                        : () => {};

                try {
                    const documentId =
                        payload?.documentId;

                    if (
                        !await canAccess(
                            documentId,
                            socket.data.userId
                        )
                    ) {
                        throw new Error("Access denied");
                    }

                    const room =
                        await getRoom(documentId);

                    const roomName =
                        getRoomName(documentId);

                    if (!socket.connected) return;

                    await socket.join(roomName);

                    if (
                        !await canAccess(
                            documentId,
                            socket.data.userId
                        )
                    ) {
                        await socket.leave(roomName);

                        throw new Error("Access denied");
                    }

                    reply({
                        success: true,

                        state: Y.encodeStateAsUpdate(
                            room.ydoc
                        )
                    });

                    emitPresence(io, roomName);

                } catch (error) {
                    reply({
                        success: false,
                        message: error.message
                    });
                }
            }
        );

        // DOCUMENT UPDATE

        socket.on(
            "document:update",
            async (payload, callback) => {

                const reply =
                    typeof callback === "function"
                        ? callback
                        : () => {};

                try {
                    const documentId =
                        payload?.documentId;

                    const update = payload?.update;

                    const roomName =
                        getRoomName(documentId);

                    if (!socket.rooms.has(roomName)) {
                        throw new Error(
                            "Join document first"
                        );
                    }

                    if (
                        !await canAccess(
                            documentId,
                            socket.data.userId,
                            true
                        )
                    ) {
                        throw new Error(
                            "Editing permission denied"
                        );
                    }

                    if (!(update instanceof Uint8Array)) {
                        throw new Error("Invalid update");
                    }

                    const bytes =
                        new Uint8Array(update);

                    if (bytes.byteLength > 2_000_000) {
                        throw new Error(
                            "Update is too large"
                        );
                    }

                    const room =
                        await getRoom(documentId);

                    await enqueue(room, async () => {

                        const candidate = new Y.Doc();

                        try {
                            Y.applyUpdate(
                                candidate,
                                Y.encodeStateAsUpdate(
                                    room.ydoc
                                )
                            );

                            Y.applyUpdate(
                                candidate,
                                bytes
                            );

                            const content =
                                yDocToProsemirrorJSON(
                                    candidate,
                                    "default"
                                );

                            schema.nodeFromJSON(
                                content
                            ).check();

                            const result =
                                await Document.updateOne(
                                    accessFilter(
                                        documentId,
                                        socket.data.userId,
                                        true
                                    ),

                                    {
                                        $set: {
                                            content,

                                            yjsState:
                                                Buffer.from(
                                                    Y.encodeStateAsUpdate(
                                                        candidate
                                                    )
                                                )
                                        }
                                    }
                                );

                            if (!result.matchedCount) {
                                throw new Error(
                                    "Editing permission denied"
                                );
                            }

                            Y.applyUpdate(
                                room.ydoc,
                                bytes
                            );

                            socket.to(roomName).emit(
                                "document:update",
                                {
                                    documentId,
                                    update: bytes
                                }
                            );

                            // AUTOMATIC VERSION HISTORY

                            try {
                                await createAutomaticSnapshot(
                                    documentId,
                                    socket.data.userId
                                );

                            } catch (error) {
                                console.error(
                                    "Snapshot failed:",
                                    error.message
                                );
                            }

                        } finally {
                            candidate.destroy();
                        }
                    });

                    reply({
                        success: true
                    });

                } catch (error) {
                    reply({
                        success: false,
                        message: error.message
                    });
                }
            }
        );

        // LEAVE DOCUMENT

        socket.on(
            "document:leave",
            async payload => {

                const roomName =
                    getRoomName(payload?.documentId);

                await socket.leave(roomName);

                emitPresence(io, roomName);
            }
        );

        // DISCONNECT

        socket.on("disconnecting", () => {

            for (const roomName of socket.rooms) {

                if (roomName.startsWith("document:")) {

                    const size =
                        io.sockets.adapter.rooms
                            .get(roomName)?.size || 1;

                    socket.to(roomName).emit(
                        "document:presence",
                        {
                            count: Math.max(0, size - 1)
                        }
                    );
                }
            }
        });

        socket.on("disconnect", () => {
            console.log(
                "Socket disconnected:",
                socket.id
            );
        });
    });
}