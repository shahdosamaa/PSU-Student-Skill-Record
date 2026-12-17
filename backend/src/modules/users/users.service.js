import prisma from "../../db.js";
import supabase from "../../config/supabase.js";
export const getMyProfile = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      studentProfile: {
        select: {
          id: true,
          studentId: true,
          faculty: true,
          department: true,
          academicYear: true,
          bio: true,
          profilePhotoUrl: true,
          isPortfolioPublic: true,
        },
      },
    },
  });

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return user;
};


export const updateMyProfile = async (userId, data) => {
  const existingUser = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });

  if (!existingUser) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  const {
    fullName,
    studentId,
    faculty,
    department,
    academicYear,
    bio,
    profilePhotoUrl,
  } = data;

  try {
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(fullName !== undefined && { fullName }),

        studentProfile: {
          update: {
            ...(studentId !== undefined && { studentId }),
            ...(faculty !== undefined && { faculty }),
            ...(department !== undefined && { department }),
            ...(academicYear !== undefined && { academicYear }),
            ...(bio !== undefined && { bio }),
            ...(profilePhotoUrl !== undefined && { profilePhotoUrl }),
          },
        },
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        studentProfile: {
          select: {
            id: true,
            studentId: true,
            faculty: true,
            department: true,
            academicYear: true,
            bio: true,
            profilePhotoUrl: true,
            isPortfolioPublic: true,
          },
        },
      },
    });

    return updatedUser;
  } catch (error) {
    if (error.code === "P2002") {
      const duplicateError = new Error(
        "This Student ID is already registered"
      );
      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;
  }
};


export const getUserById = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      studentProfile: {
        select: {
          id: true,
          studentId: true,
          faculty: true,
          department: true,
          academicYear: true,
          bio: true,
          profilePhotoUrl: true,
          isPortfolioPublic: true,
        },
      },
    },
  });

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return user;
};
// Upload profile photo
export const uploadProfilePhotoService = async (userId, file) => {
  if (!file) {
    const error = new Error("Please select a profile photo");
    error.statusCode = 400;
    throw error;
  }

  const studentProfile = await prisma.studentProfile.findUnique({
    where: { userId },
    select: {
      id: true,
      profilePhotoUrl: true,
    },
  });

  if (!studentProfile) {
    const error = new Error("Student profile not found");
    error.statusCode = 404;
    throw error;
  }

  const fileExtension = file.mimetype.split("/")[1];
  const filePath = `${userId}/profile-photo.${fileExtension}`;

  const { error: uploadError } = await supabase.storage
    .from("profile-photos")
    .upload(filePath, file.buffer, {
      contentType: file.mimetype,
      upsert: true,
    });

  if (uploadError) {
    const error = new Error("Failed to upload profile photo");
    error.statusCode = 500;
    throw error;
  }

  const { data } = supabase.storage
    .from("profile-photos")
    .getPublicUrl(filePath);

  const updatedProfile = await prisma.studentProfile.update({
    where: { id: studentProfile.id },
    data: {
      profilePhotoUrl: data.publicUrl,
    },
  });

  return updatedProfile;
};