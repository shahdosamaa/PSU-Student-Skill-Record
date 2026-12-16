
import prisma from "../../db.js";

// Common response data
const recordInclude = {
  category: true,
  links: true,
  skills: {
    include: {
      skill: true,
    },
  },
};

// Get student's profile ID
const getStudentProfile = async (userId) => {
  const profile = await prisma.studentProfile.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!profile) {
    const error = new Error("Student profile not found");
    error.statusCode = 404;
    throw error;
  }

  return profile;
};

// Check that category exists and is active
const checkCategory = async (categoryId) => {
  const category = await prisma.recordCategory.findFirst({
    where: {
      id: categoryId,
      isActive: true,
    },
  });

  if (!category) {
    const error = new Error("Category not found or inactive");
    error.statusCode = 404;
    throw error;
  }
};

// Check that all selected skills exist and are active
const checkSkills = async (skillIds) => {
  const uniqueSkillIds = [...new Set(skillIds)];

  if (uniqueSkillIds.length !== skillIds.length) {
    const error = new Error("Duplicate skill IDs are not allowed");
    error.statusCode = 400;
    throw error;
  }

  if (uniqueSkillIds.length === 0) return;

  const skills = await prisma.skill.findMany({
    where: {
      id: { in: uniqueSkillIds },
      isActive: true,
    },
    select: { id: true },
  });

  if (skills.length !== uniqueSkillIds.length) {
    const error = new Error("One or more skills are invalid or inactive");
    error.statusCode = 400;
    throw error;
  }
};

// Get all records belonging to the logged-in student
export const getAllRecordsService = async (userId) => {
  const profile = await getStudentProfile(userId);

  return prisma.studentRecord.findMany({
    where: {
      studentProfileId: profile.id,
    },
    include: recordInclude,
    orderBy: {
      createdAt: "desc",
    },
  });
};

// Get one record belonging to the logged-in student
export const getRecordByIdService = async (userId, recordId) => {
  const profile = await getStudentProfile(userId);

  const record = await prisma.studentRecord.findFirst({
    where: {
      id: recordId,
      studentProfileId: profile.id,
    },
    include: recordInclude,
  });

  if (!record) {
    const error = new Error("Record not found");
    error.statusCode = 404;
    throw error;
  }

  return record;
};

// Create a new student record
export const createRecordService = async (userId, data) => {
  const profile = await getStudentProfile(userId);

  await checkCategory(data.categoryId);
  await checkSkills(data.skillIds);

  const {
    categoryId,
    title,
    organization,
    description,
    studentRole,
    startDate,
    completionDate,
    links = [],
    skillIds = [],
  } = data;

  return prisma.studentRecord.create({
    data: {
      studentProfileId: profile.id,
      categoryId,
      title,
      organization,
      description,
      studentRole,
      startDate: startDate ? new Date(startDate) : undefined,
      completionDate: completionDate
        ? new Date(completionDate)
        : undefined,
      links: {
        create: links,
      },
      skills: {
        create: skillIds.map((skillId) => ({
          skill: {
            connect: { id: skillId },
          },
        })),
      },
    },
    include: recordInclude,
  });
};

// Update an existing student record
export const updateRecordService = async (userId, recordId, data) => {
  const profile = await getStudentProfile(userId);

  const existingRecord = await prisma.studentRecord.findFirst({
    where: {
      id: recordId,
      studentProfileId: profile.id,
    },
  });

  if (!existingRecord) {
    const error = new Error("Record not found");
    error.statusCode = 404;
    throw error;
  }

  // Only pending records can be updated
  if (existingRecord.status !== "PENDING") {
    const error = new Error(
      "Only pending records can be updated"
    );
    error.statusCode = 403;
    throw error;
  }

  // Validate dates using both new and existing values
  const effectiveStartDate =
    data.startDate !== undefined
      ? new Date(data.startDate)
      : existingRecord.startDate;

  const effectiveCompletionDate =
    data.completionDate !== undefined
      ? new Date(data.completionDate)
      : existingRecord.completionDate;

  if (
    effectiveStartDate &&
    effectiveCompletionDate &&
    effectiveCompletionDate < effectiveStartDate
  ) {
    const error = new Error(
      "Completion date cannot be before start date"
    );
    error.statusCode = 400;
    throw error;
  }

  if (data.skillIds !== undefined) {
    await checkSkills(data.skillIds);
  }

  const {
    links,
    skillIds,
    startDate,
    completionDate,
    ...recordData
  } = data;

  return prisma.$transaction(async (tx) => {
    const updateData = {
      ...recordData,
      ...(startDate !== undefined && {
        startDate: startDate ? new Date(startDate) : null,
      }),
      ...(completionDate !== undefined && {
        completionDate: completionDate
          ? new Date(completionDate)
          : null,
      }),
    };

    await tx.studentRecord.update({
      where: { id: recordId },
      data: updateData,
    });

    // Replace evidence links only when links are provided
    if (links !== undefined) {
      await tx.recordLink.deleteMany({
        where: { recordId },
      });

      if (links.length > 0) {
        await tx.recordLink.createMany({
          data: links.map((link) => ({
            recordId,
            title: link.title,
            url: link.url,
          })),
        });
      }
    }

    // Replace record skills only when skillIds are provided
    if (skillIds !== undefined) {
      await tx.recordSkill.deleteMany({
        where: { recordId },
      });

      if (skillIds.length > 0) {
        await tx.recordSkill.createMany({
          data: skillIds.map((skillId) => ({
            recordId,
            skillId,
          })),
        });
      }
    }

    return tx.studentRecord.findUnique({
      where: { id: recordId },
      include: recordInclude,
    });
  });
};

// Delete a student's own record
export const deleteRecordService = async (userId, recordId) => {
  const profile = await getStudentProfile(userId);

  const record = await prisma.studentRecord.findFirst({
    where: {
      id: recordId,
      studentProfileId: profile.id,
    },
  });

  if (!record) {
    const error = new Error("Record not found");
    error.statusCode = 404;
    throw error;
  }

  // Only pending records can be deleted
  if (record.status !== "PENDING") {
    const error = new Error(
      "Only pending records can be deleted"
    );
    error.statusCode = 403;
    throw error;
  }

  await prisma.studentRecord.delete({
    where: { id: recordId },
  });

  return { message: "Record deleted successfully" };
};
