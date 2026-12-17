import prisma from "../../db.js";
import supabase from "../../config/supabase.js";

// Shared profile fields
const studentProfileSelect = {
  id: true,
  studentId: true,
  facultyId: true,
  departmentId: true,
  academicYear: true,
  bio: true,
  profilePhotoUrl: true,
  isPortfolioPublic: true,
  facultyInfo: {
    select: {
      id: true,
      name: true,
    },
  },
  departmentInfo: {
    select: {
      id: true,
      name: true,
    },
  },
};

// Get current user's profile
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
        select: studentProfileSelect,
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

// Update current user's profile
export const updateMyProfile = async (userId, data) => {
  const existingUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      studentProfile: {
        select: {
          id: true,
          facultyId: true,
          departmentId: true,
        },
      },
    },
  });

  if (!existingUser) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  const { fullName, studentId, facultyId, departmentId, academicYear, bio } =
    data;

  const currentProfile = existingUser.studentProfile;

  if (!currentProfile) {
    const error = new Error("Student profile not found");
    error.statusCode = 404;
    throw error;
  }

  // Determine the resulting faculty and department
  const resultingFacultyId =
    facultyId !== undefined ? facultyId : currentProfile.facultyId;

  let resultingDepartmentId =
    departmentId !== undefined ? departmentId : currentProfile.departmentId;

  // If the faculty changes, clear the old department
  if (
    facultyId !== undefined &&
    facultyId !== currentProfile.facultyId &&
    departmentId === undefined
  ) {
    resultingDepartmentId = null;
  }

  // Validate faculty
  if (resultingFacultyId !== null) {
    const faculty = await prisma.faculty.findUnique({
      where: { id: resultingFacultyId },
      select: { id: true },
    });

    if (!faculty) {
      const error = new Error("Faculty not found");
      error.statusCode = 404;
      throw error;
    }
  }

  // A department cannot exist without a faculty
  if (resultingDepartmentId !== null) {
    if (resultingFacultyId === null) {
      const error = new Error("A department must belong to a selected faculty");
      error.statusCode = 400;
      throw error;
    }

    // Ensure the department belongs to the selected faculty
    const department = await prisma.department.findFirst({
      where: {
        id: resultingDepartmentId,
        facultyId: resultingFacultyId,
      },
      select: { id: true },
    });

    if (!department) {
      const error = new Error(
        "The selected department does not belong to the selected faculty",
      );
      error.statusCode = 400;
      throw error;
    }
  }

  try {
    return await prisma.user.update({
      where: { id: userId },
      data: {
        ...(fullName !== undefined && { fullName }),

        studentProfile: {
          update: {
            ...(studentId !== undefined && { studentId }),
            ...(facultyId !== undefined && { facultyId }),
            ...(departmentId !== undefined && { departmentId }),

            // Clear department automatically when faculty changes
            ...(facultyId !== undefined &&
              facultyId !== currentProfile.facultyId &&
              departmentId === undefined && {
                departmentId: null,
              }),

            ...(academicYear !== undefined && { academicYear }),
            ...(bio !== undefined && { bio }),
          },
        },
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        studentProfile: {
          select: studentProfileSelect,
        },
      },
    });
  } catch (error) {
    if (error.code === "P2002") {
      const duplicateError = new Error("This Student ID is already registered");
      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;
  }
};

// Get user by ID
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
        select: studentProfileSelect,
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
  const filePath = `${userId}/profile-photo-${Date.now()}.${fileExtension}`;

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

// Remove profile photo
export const removeProfilePhotoService = async (userId) => {
  // Find the student's profile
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

  // No photo is currently saved
  if (!studentProfile.profilePhotoUrl) {
    return studentProfile;
  }

  // Clear the photo URL from the database first
  const updatedProfile = await prisma.studentProfile.update({
    where: { id: studentProfile.id },
    data: { profilePhotoUrl: null },
  });

  // Extract the file path from the Supabase public URL
  const publicUrl = new URL(studentProfile.profilePhotoUrl);
  const bucketPath = "/storage/v1/object/public/profile-photos/";

  const pathIndex = publicUrl.pathname.indexOf(bucketPath);

  if (pathIndex === -1) {
    const error = new Error("Invalid profile photo URL");
    error.statusCode = 500;
    throw error;
  }

  const filePath = decodeURIComponent(
    publicUrl.pathname.slice(pathIndex + bucketPath.length),
  );

  // Remove the image from Supabase Storage
  const { error: deleteError } = await supabase.storage
    .from("profile-photos")
    .remove([filePath]);

  if (deleteError) {
    const error = new Error(
      "Profile photo was removed from the profile, but storage cleanup failed.",
    );
    error.statusCode = 500;
    throw error;
  }

  return updatedProfile;
};

// Get all users (Admin)
export const getAllUsers = async () => {
  return await prisma.user.findMany({
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      studentProfile: {
        select: {
          ...studentProfileSelect,
          _count: {
            select: {
              records: true,
              studentSkills: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

// Activate or deactivate a user (Admin)
export const updateUserStatus = async (userId, isActive) => {
  const existingUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      role: true,
    },
  });

  if (!existingUser) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  if (existingUser.role !== "STUDENT") {
    const error = new Error("Only student accounts can be updated");
    error.statusCode = 403;
    throw error;
  }

  return await prisma.user.update({
    where: { id: userId },
    data: { isActive },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      isActive: true,
    },
  });
};
