const express = require("express");

const workspaceModel = require("../models/workspace.model");
const userModel = require("../models/user.model");

const authMiddleware = require("../middleware/auth.middleware");

const authorizeWorkspace = require("../middleware/workspace.middleware");

const workspaceRouter = express.Router();


// ==================================
// API 1
// CREATE WORKSPACE
// POST /api/workspaces
// ==================================

workspaceRouter.post("/", authMiddleware, async (req, res) => {

    try {

        const { name } = req.body || {};

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                message: "Workspace name is required"
            });
        }

        const workspace = await workspaceModel.create({

            name: name.trim(),

            owner: req.user._id,

            members: []

        });

        return res.status(201).json({

            message: "Workspace created successfully",

            workspace: {
                id: workspace._id,
                name: workspace.name,
                owner: workspace.owner,
                role: "owner"
            }

        });

    }
    catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }

});


// ==================================
// API 2
// GET WORKSPACE
// GET /api/workspaces/:workspaceId
// ==================================

workspaceRouter.get(
    "/:workspaceId",
    authMiddleware,
    authorizeWorkspace("editor", "viewer"),
    (req, res) => {

        return res.status(200).json({

            message: "Workspace fetched successfully",

            workspace: {
                id: req.workspace._id,
                name: req.workspace.name,
                owner: req.workspace.owner,
                role: req.workspaceRole
            }

        });

    }
);


// ==================================
// ADD MEMBER
// POST /api/workspaces/:workspaceId/members
// ==================================

// Purpose: Allows the workspace owner to add another registered user as an editor or viewer.

workspaceRouter.post(
    "/:workspaceId/members",
    authMiddleware,
    authorizeWorkspace("owner"),
    async (req, res) => {

        try {

            const { email, role } = req.body || {};

            if (
                typeof email !== "string" ||
                !email.trim() ||
                !["editor", "viewer"].includes(role)
            ) {
                return res.status(400).json({
                    message: "Valid email and role are required"
                });
            }

            // Find user to add
            const newMember = await userModel.findOne({
                email: email.trim().toLowerCase()
            });

            if (!newMember) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            // Owner cannot be added as another member
            if (
                newMember._id.toString() ===
                req.workspace.owner.toString()
            ) {
                return res.status(400).json({
                    message: "User is already the workspace owner"
                });
            }

            // Check duplicate membership
            const alreadyMember = req.workspace.members.some(
                (member) =>
                    member.user.toString() === newMember._id.toString()
            );

            if (alreadyMember) {
                return res.status(409).json({
                    message: "User is already a workspace member"
                });
            }

            req.workspace.members.push({
                user: newMember._id,
                role: role
            });

            await req.workspace.save();

            return res.status(200).json({
                message: "Member added successfully"
            });

        }
        catch (error) {

            console.error(error);

            return res.status(500).json({
                message: "Internal server error"
            });
        }

    }
);


// ==================================
// UPDATE WORKSPACE NAME
// PATCH /api/workspaces/:workspaceId
// ==================================

workspaceRouter.patch(
    "/:workspaceId",
    authMiddleware,
    authorizeWorkspace("owner"),
    async (req, res) => {

        try {

            const { name } = req.body || {};

            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    message: "Valid workspace name is required"
                });
            }

            req.workspace.name = name.trim();

            await req.workspace.save();

            return res.status(200).json({
                message: "Workspace updated successfully",
                name: req.workspace.name
            });

        }
        catch (error) {

            console.error(error);

            return res.status(500).json({
                message: "Internal server error"
            });
        }

    }
);


module.exports = workspaceRouter;