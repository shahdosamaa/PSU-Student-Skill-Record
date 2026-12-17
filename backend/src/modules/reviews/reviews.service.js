
import prisma from "../../db.js";

// Data included when returning a record for admin review
const reviewRecordInclude = {
  category: true,

  links: true,

  skills: {
    include: {
      skill: true,
    },
  },

  student: {
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
        },
      },

      facultyInfo: true,
      departmentInfo: true,
    },
  },
};

// Helper for application errors
const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// 1. Get all pending records
export const getPendingRecordsService = async () => {
  return await prisma.studentRecord.findMany({
    where: {
      status: "PENDING",
    },

    include: reviewRecordInclude,

    orderBy: {
      createdAt: "desc",
    },
  });
};

// 2. Get one record with all details for review
export const getRecordForReviewService = async (recordId) => {
  const record = await prisma.studentRecord.findUnique({
    where: {
      id: recordId,
    },

    include: reviewRecordInclude,
  });

  if (!record) {
    throw createError("Record not found", 404);
  }

  return record;
};

// 3. Approve or reject a record
const reviewRecordService = async ({
  recordId,
  adminId,
  newStatus,
  comment = null,
}) => {
  if (newStatus === "REJECTED" && !comment?.trim()) {
    throw createError("A rejection reason is required", 400);
  }

  return await prisma.$transaction(async (tx) => {
    // Check that the record exists and is still pending
    const existingRecord = await tx.studentRecord.findUnique({
      where: {
        id: recordId,
      },

      select: {
        id: true,
        status: true,
      },
    });

    if (!existingRecord) {
      throw createError("Record not found", 404);
    }

    if (existingRecord.status !== "PENDING") {
      throw createError(
        "Only pending records can be reviewed",
        409
      );
    }

    // Update only if the record is still pending
    const updateResult = await tx.studentRecord.updateMany({
      where: {
        id: recordId,
        status: "PENDING",
      },

      data: {
        status: newStatus,
      },
    });

    if (updateResult.count !== 1) {
      throw createError(
        "This record has already been reviewed",
        409
      );
    }

    // Save the review decision
    await tx.recordReview.create({
      data: {
        recordId,
        adminId,
        previousStatus: existingRecord.status,
        newStatus,
        comment: comment?.trim() || null,
      },
    });

    // Return the updated record
    return await tx.studentRecord.findUnique({
      where: {
        id: recordId,
      },

      include: {
        ...reviewRecordInclude,

        reviews: {
          orderBy: {
            reviewedAt: "desc",
          },

          include: {
            admin: {
              select: {
                id: true,
                fullName: true,
                email: true,
              },
            },
          },
        },
      },
    });
  });
};

// 4. Approve a record
export const approveRecordService = async (
  recordId,
  adminId,
  comment = null
) => {
  return reviewRecordService({
    recordId,
    adminId,
    newStatus: "APPROVED",
    comment,
  });
};

// 5. Reject a record
export const rejectRecordService = async (
  recordId,
  adminId,
  comment
) => {
  return reviewRecordService({
    recordId,
    adminId,
    newStatus: "REJECTED",
    comment,
  });
};

// 6. Get review history of a record
export const getReviewHistoryService = async (recordId) => {
  const record = await prisma.studentRecord.findUnique({
    where: {
      id: recordId,
    },

    select: {
      id: true,
    },
  });

  if (!record) {
    throw createError("Record not found", 404);
  }

  return await prisma.recordReview.findMany({
    where: {
      recordId,
    },

    include: {
      admin: {
        select: {
          id: true,
          fullName: true,
          email: true,
        },
      },
    },

    orderBy: {
      reviewedAt: "desc",
    },
  });
};
