
import express from "express";
import authRoutes from "./modules/auth/auth.routes.js";
import { notFound, errorHandler } from "./middlewares/errorHandler.js";
import usersRoutes from "./modules/users/users.routes.js";

const app = express();

app.use(express.json());

// Public route
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Welcome to PSU Student Skill Record Backend"
    });
});

// Authentication routes
app.use("/api/v1/auth", authRoutes);

app.use("/api/v1/users", usersRoutes);
// Handle unknown routes
app.use(notFound);

// Global error handler
app.use(errorHandler);
export default app;
