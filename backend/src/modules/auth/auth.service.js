
import bcrypt from "bcrypt";
import prisma from "../../db.js";

const SALT_ROUNDS = 10;

// Hash password during registration
export const hashPassword = async (password) => {
    return bcrypt.hash(password, SALT_ROUNDS);
};

// Compare password during login
export const comparePassword = async (password, hashedPassword) => {
    return bcrypt.compare(password, hashedPassword);
};

// Create a new student account
export const createStudentAccount = async ({ fullName, email, password }) => {
    const existingUser = await prisma.user.findUnique({
        where: { email },
    });

    if (existingUser) {
        const error = new Error("Email is already registered");
        error.statusCode = 409;
        throw error;
    }

    const passwordHash = await hashPassword(password);

    try {
        const user = await prisma.user.create({
            data: {
                fullName,
                email,
                passwordHash,
                role: "STUDENT",
                studentProfile: {
                    create: {},
                },
            },
            select: {
                id: true,
                fullName: true,
                email: true,
                role: true,
            },
        });

        return user;
    } catch (error) {
        // Handle duplicate email if two requests arrive simultaneously
        if (error.code === "P2002") {
            const duplicateError = new Error("Email is already registered");
            duplicateError.statusCode = 409;
            throw duplicateError;
        }

        throw error;
    }
};

// Find an existing user by email
export const findUserByEmail = async (email) => {
    return prisma.user.findUnique({
        where: { email },
    });
};

// Authenticate an existing user
export const authenticateUser = async ({ email, password }) => {
    const user = await findUserByEmail(email);

    if (!user) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    if (!user.isActive) {
        const error = new Error("Account is deactivated");
        error.statusCode = 403;
        throw error;
    }

    const isPasswordValid = await comparePassword(
        password,
        user.passwordHash
    );

    if (!isPasswordValid) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    return {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
    };
};
