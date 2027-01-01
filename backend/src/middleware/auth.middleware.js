const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model");

async function authMiddleware(req, res, next) {

    try {

        // 1. Get token from cookie
        const token = req.cookies?.jwt_token;

        if (!token) {
            return res.status(401).json({
                message: "Authentication required. Please login."
            });
        }

        // 2. Verify JWT
        let decoded;

        try {
            decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );
        }
        catch (error) {

            if (
                error.name === "JsonWebTokenError" ||
                error.name === "TokenExpiredError"
            ) {
                return res.status(401).json({
                    message: "Invalid or expired token. Please login again."
                });
            }

            throw error;
        }

        // 3. Find user in database
        const user = await userModel
            .findById(decoded.id)
            .select("-password");

        if (!user) {
            return res.status(401).json({
                message: "User no longer exists. Please login again."
            });
        }
        // .select() This tells Mongoose not to include the password field in the returned document.

        // 4. Attach user to request
        req.user = user;

        // 5. Allow next route to execute
        next();

    }
    catch (error) {

        console.error("Authentication error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}

module.exports = authMiddleware;