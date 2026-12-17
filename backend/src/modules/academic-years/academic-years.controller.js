import { asyncHandler } from "../../utils/asyncHandler.js";
import { getAcademicYearsService } from "./academic-years.service.js";

export const getAcademicYears = asyncHandler(async (req, res) => {
  const academicYears = getAcademicYearsService();

  res.status(200).json({
    success: true,
    data: academicYears,
  });
});