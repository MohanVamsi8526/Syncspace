import Document from "../models/Document.js";
import DocumentVersion from "../models/DocumentVersion.js";

const SNAPSHOT_INTERVAL = 5 * 60 * 1000;

const EMPTY_DOCUMENT = {
    type: "doc",
    content: [{ type: "paragraph" }]
};

export async function createSnapshot(
    documentId,
    userId,
    label = "Automatic snapshot",
    type = "automatic"
) {
    const document = await Document.findById(
        documentId
    );

    if (!document) {
        throw new Error("Document not found");
    }

    return DocumentVersion.create({
        document: document._id,
        title: document.title,
        content: document.content || EMPTY_DOCUMENT,
        createdBy: userId,
        label,
        type
    });
}

export async function createAutomaticSnapshot(
    documentId,
    userId
) {
    const latest = await DocumentVersion.findOne({
        document: documentId
    }).sort({ createdAt: -1 });

    if (latest) {
        const elapsed =
            Date.now() -
            new Date(latest.createdAt).getTime();

        if (elapsed < SNAPSHOT_INTERVAL) {
            return null;
        }
    }

    return createSnapshot(
        documentId,
        userId,
        "Automatic snapshot",
        "automatic"
    );
}