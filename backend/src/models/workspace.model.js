const mongoose = require("mongoose");

const workspaceSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    // Workspace creator
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Other workspace members
    members: [
        {
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
                required: true
            },

            role: {
                type: String,
                enum: ["editor", "viewer"],
                default: "viewer"
            }
        }
    ]

}, {
    timestamps: true
});

const workspaceModel = mongoose.model(
    "Workspace",
    workspaceSchema
);

module.exports = workspaceModel;