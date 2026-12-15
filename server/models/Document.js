import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            default: "Untitled document",
            maxlength: 150
        },

        content: {
            type: mongoose.Schema.Types.Mixed,
            default: () => ({
                type: "doc",
                content: [{ type: "paragraph" }]
            })
        },

        yjsState: {
            type: Buffer,
            default: null,
            select: false
        },

        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        isFavorite: {
            type: Boolean,
            default: false
        },

        color: {
            type: String,
            enum: ["sage", "peach", "lavender", "sand"],
            default: "sage"
        },

        collaborators: [
            {
                user: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User"
                },

                role: {
                    type: String,
                    enum: ["viewer", "editor"],
                    default: "viewer"
                }
            }
        ]
    },
    {
        timestamps: true
    }
);

documentSchema.index({
    owner: 1,
    updatedAt: -1
});

const Document = mongoose.model(
    "Document",
    documentSchema
);

export default Document;