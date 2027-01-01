const express = require("express");
const userModel = require("../models/user.model");
const bcrypt = require("bcrypt"); // it is used to hash the password before storing it in the database
const jwt = require("jsonwebtoken");

const authRouter = express.Router(); // this is used to create a new router object that will handle all the routes
const authMiddleware = require("../middleware/auth.middleware");


// Cookie configuration
const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict"
};

// Generate JWT
// We need to generate JWT after successful registration and successful login.
// Instead of writing the same jwt.sign() code twice, we created a reusable function
function generateToken(userId) {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
}


// ====================================
// REGISTER API
// POST /api/auth/register
// ====================================

authRouter.post("/register", async (req, res) => {

    try {

        const { name, email, password } = req.body || {};

        // Validate input
        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Please provide name, email and password"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Check existing user
        const existingUser = await userModel.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "User already exists with this email"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create user
        const user = await userModel.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        // Generate JWT
        const token = generateToken(user._id);

        // Store JWT in cookie
        res.cookie("jwt_token", token, {
            ...cookieOptions,
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
        });

        // What happens now?
        // The server sends a response header that instructs the browser to store the JWT cookie.
        // The browser stores it and can automatically send it with future matching requests.

        return res.status(201).json({
            message: "User registered successfully",

            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    }
    catch (error) {

        console.error("Registration error:", error);

        // Duplicate email index error
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        return res.status(500).json({
            message: "Internal server error"
        });
    }

});







// ====================================
// LOGIN API
// POST /api/auth/login
// ====================================

authRouter.post("/login", async (req, res) => {

    try {

        const { email, password } = req.body || {};

        // Validate input
        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Please provide email and password"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Find user
        const user = await userModel.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Compare password
        const isPasswordMatched = await bcrypt.compare(
            password, // jo user ne login karte waqt dala
            user.password // jo db me hai 
        );

        if (!isPasswordMatched) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Generate JWT
        const token = generateToken(user._id);

        // Store JWT in cookie
        res.cookie("jwt_token", token, {
            ...cookieOptions,
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            message: "Login successful",

            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    }
    catch (error) {

        console.error("Login error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }

});


// ====================================
// LOGOUT API
// POST /api/auth/logout
// ====================================

authRouter.post("/logout", (req, res) => {

    res.clearCookie("jwt_token", cookieOptions);

    return res.status(200).json({
        message: "Logout successful"
    });

});

// ====================================
// GET CURRENT USER API
// GET /api/auth/me
// ====================================


authRouter.get("/me", authMiddleware, (req, res) => {

    return res.status(200).json({
        message: "User fetched successfully",

        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email
        }
    });

});


module.exports = authRouter;