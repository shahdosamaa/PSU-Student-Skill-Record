import {
  getMyProfile,
  updateMyProfile,
  getUserById,
  uploadProfilePhotoService,
  removeProfilePhotoService,
  getAllUsers,
  updateUserStatus,
} from "./users.service.js";

import { asyncHandler } from "../../utils/asyncHandler.js";
export const getMe = asyncHandler(async (req, res) => {
  const user = await getMyProfile(req.user.userId);

  res.status(200).json({
    success: true,
    data: user,
  });
});

export const updateMe = asyncHandler(async (req, res) => {
  const user = await updateMyProfile(req.user.userId, req.body);

  res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    data: user,
  });
});

export const getUser = asyncHandler(async (req, res) => {
  const user = await getUserById(req.params.id);

  res.status(200).json({
    success: true,
    data: user,
  });
});
// Upload profile photo
export const uploadProfilePhoto = asyncHandler(async (req, res) => {
  const profile = await uploadProfilePhotoService(req.user.userId, req.file);

  res.status(200).json({
    success: true,
    message: "Profile photo uploaded successfully",
    data: profile,
  });
});

export const removeProfilePhoto = asyncHandler(async (req, res) => {
  const profile = await removeProfilePhotoService(req.user.userId);

  res.status(200).json({
    success: true,
    message: "Profile photo removed successfully",
    data: profile,
  });
});

 // Get all users (Admin)
export const getUsers = asyncHandler(async (req, res) => {
  const users = await getAllUsers();

  res.status(200).json({
    success: true,
    count: users.length,
    data: users,
  });
});

// Activate or deactivate a student account (Admin)
export const changeUserStatus = asyncHandler(async (req, res) => {
  const user = await updateUserStatus(
    req.params.id,
    req.body.isActive
  );

  res.status(200).json({
    success: true,
    message: user.isActive
      ? "User activated successfully"
      : "User deactivated successfully",
    data: user,
  });
});
