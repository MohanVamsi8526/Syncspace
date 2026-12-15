import mongoose from "mongoose";

const documentVersionSchema = new mongoose.Schema(
    {
        document: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Document",
            required: true,
            index: true
        },

        title: {
            type: String,
            required: true
        },

        label: {
            type: String,
            default: "Automatic snapshot",
            maxlength: 150
        },

        content: {
            type: mongoose.Schema.Types.Mixed,
            required: true
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        type: {
            type: String,
            enum: ["automatic", "manual", "backup"],
            default: "automatic"
        }
    },

    {
        timestamps: true
    }
);

documentVersionSchema.index({
    document: 1,
    createdAt: -1
});

const DocumentVersion = mongoose.model(
    "DocumentVersion",
    documentVersionSchema
);

export default DocumentVersion;