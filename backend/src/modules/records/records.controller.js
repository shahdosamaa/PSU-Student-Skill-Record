
import { asyncHandler } from "../../utils/asyncHandler.js";

import {
  getAllRecordsService,
  getRecordByIdService,
  createRecordService,
  updateRecordService,
  deleteRecordService,
} from "./records.service.js";

// Get all records
export const getRecords = asyncHandler(async (req, res) => {
  const records = await getAllRecordsService(req.user.userId);

  res.status(200).json({
    success: true,
    data: records,
  });
});

// Get one record
export const getRecord = asyncHandler(async (req, res) => {
  const record = await getRecordByIdService(
    req.user.userId,
    req.params.id
  );

  res.status(200).json({
    success: true,
    data: record,
  });
});

// Create a new record
export const createRecord = asyncHandler(async (req, res) => {
  const record = await createRecordService(
    req.user.userId,
    req.body
  );

  res.status(201).json({
    success: true,
    message: "Record created successfully",
    data: record,
  });
});

// Update a record
export const updateRecord = asyncHandler(async (req, res) => {
  const record = await updateRecordService(
    req.user.userId,
    req.params.id,
    req.body
  );

  res.status(200).json({
    success: true,
    message: "Record updated successfully",
    data: record,
  });
});

// Delete a record
export const deleteRecord = asyncHandler(async (req, res) => {
  await deleteRecordService(
    req.user.userId,
    req.params.id
  );

  res.status(200).json({
    success: true,
    message: "Record deleted successfully",
  });
});
