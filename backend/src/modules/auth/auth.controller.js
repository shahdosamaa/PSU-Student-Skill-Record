import { asyncHandler } from "../../utils/asyncHandler.js";

// Register new user
export const register = asyncHandler(async (req, res) => {
    res.status(501).json({
        success: false,
        message: "Registration is pending database integration"
    });
});

// Login existing user
export const login = asyncHandler(async (req, res) => {
    res.status(501).json({
        success: false,
        message: "Login is pending database integration"
    });
});