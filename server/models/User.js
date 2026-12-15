import mongoose from "mongoose";

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        select: false,

        required: function () {
            return !this.googleId;
        }
    },

    googleId: {
        type: String,
        unique: true,
        sparse: true,
        select: false
    },

    avatar: {
        type: String,
        default: ""
    },

    isVerified: {
        type: Boolean,
        default: false
    }

}, {
    timestamps: true
});

const User = mongoose.model(
    "User",
    userSchema
);

export default User;