
import {
  getAllSkills,
  getSkillById,
  createSkillService,
  updateSkillService,
  deactivateSkillService,
  getMySkillsService,
  updateMySkillsService,
} from "./skills.service.js";

import { asyncHandler } from "../../utils/asyncHandler.js";

// Get all active skills
export const getSkills = asyncHandler(async (req, res) => {
  const skills = await getAllSkills();

  res.status(200).json({
    success: true,
    data: skills,
  });
});

// Get one skill
export const getSkill = asyncHandler(async (req, res) => {
  const skill = await getSkillById(req.params.id);

  res.status(200).json({
    success: true,
    data: skill,
  });
});

// Create a skill (ADMIN)
export const createSkill = asyncHandler(async (req, res) => {
  const skill = await createSkillService(req.body);

  res.status(201).json({
    success: true,
    message: "Skill created successfully",
    data: skill,
  });
});

// Update a skill (ADMIN)
export const updateSkill = asyncHandler(async (req, res) => {
  const skill = await updateSkillService(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: "Skill updated successfully",
    data: skill,
  });
});

// Deactivate a skill (ADMIN)
export const deactivateSkill = asyncHandler(async (req, res) => {
  const skill = await deactivateSkillService(req.params.id);

  res.status(200).json({
    success: true,
    message: "Skill deactivated successfully",
    data: skill,
  });
});

// Get logged-in student's skills
export const getMySkills = asyncHandler(async (req, res) => {
  const skills = await getMySkillsService(req.user.userId);

  res.status(200).json({
    success: true,
    data: skills,
  });
});

// Update logged-in student's skills
export const updateMySkills = asyncHandler(async (req, res) => {
  const skills = await updateMySkillsService(
    req.user.userId,
    req.body.skillIds
  );

  res.status(200).json({
    success: true,
    message: "Student skills updated successfully",
    data: skills,
  });
});
