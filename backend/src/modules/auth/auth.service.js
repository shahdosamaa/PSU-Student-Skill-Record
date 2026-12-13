import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

// Hash password during registration
export const hashPassword = async (password) => {
    return bcrypt.hash(password, SALT_ROUNDS);
};

// Compare password during login
export const comparePassword = async (password, hashedPassword) => {
    return bcrypt.compare(password, hashedPassword);
};