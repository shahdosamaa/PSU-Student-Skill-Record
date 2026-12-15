import { asyncHandler } from "../../utils/asyncHandler.js";
import {
    createStudentAccount,
    authenticateUser
} from "./auth.service.js";
import { generateToken } from "../../utils/jwt.js";

// Register new student
export const register = asyncHandler(async (req, res) => {
    const user = await createStudentAccount(req.body);

    const token = generateToken(user.id, user.role);

    res.status(201).json({
        success: true,
        message: "Registration successful",
        data: {
            user,
            token,
        },
    });
});

// Login will be implemented next

export const login = asyncHandler(async (req, res) => {
    const user = await authenticateUser(req.body);

    const token = generateToken(user.id, user.role);

    res.status(200).json({
        success: true,
        message: "Login successful",
        data: {
            user,
            token,
        },
    });
});
