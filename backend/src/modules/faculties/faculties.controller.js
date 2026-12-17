
import {
  getAllFacultiesService,
  getFacultyByIdService,
  getFacultyDepartmentsService,
} from "./faculties.service.js";

import { asyncHandler } from "../../utils/asyncHandler.js";

// GET all faculties
export const getFaculties = asyncHandler(async (req, res) => {
  const faculties = await getAllFacultiesService();

  res.status(200).json({
    success: true,
    data: faculties,
  });
});

// GET one faculty with its departments
export const getFaculty = asyncHandler(async (req, res) => {
  const faculty = await getFacultyByIdService(req.params.id);

  res.status(200).json({
    success: true,
    data: faculty,
  });
});

// GET departments of a specific faculty
export const getFacultyDepartments = asyncHandler(async (req, res) => {
  const departments = await getFacultyDepartmentsService(req.params.id);

  res.status(200).json({
    success: true,
    data: departments,
  });
});
