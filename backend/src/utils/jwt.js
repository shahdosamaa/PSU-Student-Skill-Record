import jwt from "jsonwebtoken";

const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error("JWT_SECRET is not configured");
    }

    return secret;
};

// Generate authentication token
export const generateToken = (userId, role) => {
    return jwt.sign(
        { userId, role },
        getJwtSecret(),
        { expiresIn: "1d" }
    );
};

// Verify authentication token
export const verifyToken = (token) => {
    return jwt.verify(token, getJwtSecret());
};