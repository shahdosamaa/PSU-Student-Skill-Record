
import {
  getMyProfessionalLinksService,
  createProfessionalLinkService,
  updateProfessionalLinkService,
  deleteProfessionalLinkService,
} from "./professional-links.service.js";

import { asyncHandler } from "../../utils/asyncHandler.js";

// Get all professional links of the logged-in student
export const getMyProfessionalLinks = asyncHandler(async (req, res) => {
  const links = await getMyProfessionalLinksService(req.user.userId);

  res.status(200).json({
    success: true,
    data: links,
  });
});

// Create a professional link
export const createProfessionalLink = asyncHandler(async (req, res) => {
  const link = await createProfessionalLinkService(
    req.user.userId,
    req.body
  );

  res.status(201).json({
    success: true,
    message: "Professional link created successfully",
    data: link,
  });
});

// Update a professional link
export const updateProfessionalLink = asyncHandler(async (req, res) => {
  const link = await updateProfessionalLinkService(
    req.user.userId,
    req.params.id,
    req.body
  );

  res.status(200).json({
    success: true,
    message: "Professional link updated successfully",
    data: link,
  });
});

// Delete a professional link
export const deleteProfessionalLink = asyncHandler(async (req, res) => {
  await deleteProfessionalLinkService(
    req.user.userId,
    req.params.id
  );

  res.status(200).json({
    success: true,
    message: "Professional link deleted successfully",
  });
});
