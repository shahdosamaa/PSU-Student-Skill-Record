import express from "express";
import cors from "cors";

import skillsRoutes from "./modules/skills/skills.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
import usersRoutes from "./modules/users/users.routes.js";
import categoriesRoutes from "./modules/categories/categories.routes.js";
import recordsRoutes from "./modules/records/records.routes.js";
import professionalLinksRoutes from "./modules/professional-links/professional-links.routes.js";
import facultiesRoutes from "./modules/faculties/faculties.routes.js";
import academicYearsRoutes from "./modules/academic-years/academic-years.routes.js";
import reviewsRoutes from "./modules/reviews/reviews.routes.js";
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";

import { notFound, errorHandler } from "./middlewares/errorHandler.js";

const app = express();

// CORS Configuration
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

app.use(express.json());

// Public route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to PSU Student Skill Record Backend",
  });
});

// Authentication routes
app.use("/api/v1/auth", authRoutes);

// Users routes
app.use("/api/v1/users", usersRoutes);

// Categories routes
app.use("/api/v1/categories", categoriesRoutes);

// Records routes
app.use("/api/v1/records", recordsRoutes);

// Skills routes
app.use("/api/v1/skills", skillsRoutes);

// Professional Links routes
app.use("/api/v1/professional-links", professionalLinksRoutes);

// Faculties routes
app.use("/api/v1/faculties", facultiesRoutes);

// Academic Years routes
app.use("/api/v1/academic-years", academicYearsRoutes);

// Reviews routes (Admin only)
app.use("/api/v1/reviews", reviewsRoutes);

// Dashboard routes (Admin only)
app.use("/api/v1/dashboard", dashboardRoutes);

// Handle unknown routes
app.use(notFound);

// Global error handler
app.use(errorHandler);

export default app;
