
import { asyncHandler } from "../../utils/asyncHandler.js";
import { getDashboardStats } from "./dashboard.service.js";

export const getStats = asyncHandler(async (req, res) => {
  const stats = await getDashboardStats();

  res.status(200).json({
    success: true,
    message: "Dashboard statistics retrieved successfully",
    data: stats,
  });
});
