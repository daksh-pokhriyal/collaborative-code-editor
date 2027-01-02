const mongoose = require("mongoose");
const workspaceModel = require("../models/workspace.model");

function authorizeWorkspace(...allowedRoles) {

    return async (req, res, next) => {

        try {

            const { workspaceId } = req.params;

            // Validate workspace ID
            if (!mongoose.isValidObjectId(workspaceId)) {
                return res.status(400).json({
                    message: "Invalid workspace ID"
                });
            }

            // Find workspace
            const workspace = await workspaceModel.findById(
                workspaceId
            );

            if (!workspace) {
                return res.status(404).json({
                    message: "Workspace not found"
                });
            }

            const currentUserId = req.user._id.toString();

            // Check if user is owner
            if (workspace.owner.toString() === currentUserId) {

                req.workspace = workspace;
                req.workspaceRole = "owner";

                return next();
            }
            // if user is not owner, then check if user is a member of the workspace and has the required role permissions.
            // Find membership
            const member = workspace.members.find(
                (item) =>
                    item.user.toString() === currentUserId
            );

            if (!member) {
                return res.status(403).json({
                    message: "You don't have access to this workspace"
                });
            }
            // if user is a member, then check if the user's role is included in the allowedRoles array. If not, return a 403 Forbidden response.
            // Check role permissions
            if (!allowedRoles.includes(member.role)) {
                return res.status(403).json({
                    message: "You don't have permission for this action"
                });
            }

            req.workspace = workspace;
            req.workspaceRole = member.role;

            next();

        }
        catch (error) {

            console.error("Authorization error:", error);

            return res.status(500).json({
                message: "Internal server error"
            });
        }

    };
}

module.exports = authorizeWorkspace;