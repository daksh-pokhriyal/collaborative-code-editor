const express = require("express");
const cookieParser = require("cookie-parser");
// cookie-parser is a middleware package for Express.js (Node.js) that automatically
// reads cookies sent by the browser in incoming HTTP requests and makes them 
// easy to use inside your backend code.

const authRouter = require("./routes/auth.routes");

const app = express();
const workspaceRouter = require("./routes/workspace.routes");

// Middleware
app.use(express.json());
app.use(cookieParser());


// Routes
app.use("/api/auth", authRouter);

app.use("/api/workspaces", workspaceRouter);

module.exports = app;