
import { asyncHandler } from "../../utils/asyncHandler.js";

import {
  getPendingRecordsService,
  getRecordForReviewService,
  approveRecordService,
  rejectRecordService,
  getReviewHistoryService,
} from "./reviews.service.js";

// 1. Get all pending records
export const getPendingRecords = asyncHandler(async (req, res) => {
  const records = await getPendingRecordsService();

  res.status(200).json({
    success: true,
    count: records.length,
    data: records,
  });
});

// 2. Get one record for review
export const getRecordForReview = asyncHandler(async (req, res) => {
  const record = await getRecordForReviewService(req.params.id);

  res.status(200).json({
    success: true,
    data: record,
  });
});

// 3. Approve a record
export const approveRecord = asyncHandler(async (req, res) => {
  const record = await approveRecordService(
    req.params.id,
    req.user.userId,
    req.body.comment
  );

  res.status(200).json({
    success: true,
    message: "Record approved successfully",
    data: record,
  });
});

// 4. Reject a record
export const rejectRecord = asyncHandler(async (req, res) => {
  const record = await rejectRecordService(
    req.params.id,
    req.user.userId,
    req.body.comment
  );

  res.status(200).json({
    success: true,
    message: "Record rejected successfully",
    data: record,
  });
});

// 5. Get review history
export const getReviewHistory = asyncHandler(async (req, res) => {
  const reviews = await getReviewHistoryService(req.params.id);

  res.status(200).json({
    success: true,
    count: reviews.length,
    data: reviews,
  });
});
