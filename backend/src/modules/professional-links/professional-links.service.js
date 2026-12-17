
import prisma from "../../db.js";

// Get all professional links of the logged-in student
export const getMyProfessionalLinksService = async (userId) => {
  const profile = await prisma.studentProfile.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!profile) {
    const error = new Error("Student profile not found");
    error.statusCode = 404;
    throw error;
  }

  return await prisma.professionalLink.findMany({
    where: { studentProfileId: profile.id },
    orderBy: { platform: "asc" },
  });
};

// Create a professional link
export const createProfessionalLinkService = async (userId, data) => {
  const profile = await prisma.studentProfile.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!profile) {
    const error = new Error("Student profile not found");
    error.statusCode = 404;
    throw error;
  }

  try {
    return await prisma.professionalLink.create({
      data: {
        studentProfileId: profile.id,
        platform: data.platform,
        url: data.url,
      },
    });
  } catch (error) {
    if (error.code === "P2002") {
      const duplicateError = new Error(
        "You already have a link for this platform"
      );
      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;
  }
};

// Update an existing professional link
export const updateProfessionalLinkService = async (
  userId,
  linkId,
  data
) => {
  const profile = await prisma.studentProfile.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!profile) {
    const error = new Error("Student profile not found");
    error.statusCode = 404;
    throw error;
  }

  const existingLink = await prisma.professionalLink.findFirst({
    where: {
      id: linkId,
      studentProfileId: profile.id,
    },
  });

  if (!existingLink) {
    const error = new Error("Professional link not found");
    error.statusCode = 404;
    throw error;
  }

  return await prisma.professionalLink.update({
    where: { id: linkId },
    data: { url: data.url },
  });
};

// Delete a professional link
export const deleteProfessionalLinkService = async (userId, linkId) => {
  const profile = await prisma.studentProfile.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!profile) {
    const error = new Error("Student profile not found");
    error.statusCode = 404;
    throw error;
  }

  const existingLink = await prisma.professionalLink.findFirst({
    where: {
      id: linkId,
      studentProfileId: profile.id,
    },
  });

  if (!existingLink) {
    const error = new Error("Professional link not found");
    error.statusCode = 404;
    throw error;
  }

  return await prisma.professionalLink.delete({
    where: { id: linkId },
  });
};
