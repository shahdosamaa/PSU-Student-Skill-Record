import "dotenv/config";
import bcrypt from "bcrypt";
import prisma from "../src/db.js";

const createAdmin = async () => {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error("Admin environment variables are missing");
  }

  const email = ADMIN_EMAIL.trim().toLowerCase();

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new Error("This email is already registered");
  }

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

  const admin = await prisma.user.create({
    data: {
      fullName: ADMIN_NAME,
      email,
      passwordHash,
      role: "ADMIN",
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
    },
  });

  console.log("Admin account created successfully:");
  console.log(admin);
};

try {
  await createAdmin();
} catch (error) {
  console.error("Failed to create admin:", error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}