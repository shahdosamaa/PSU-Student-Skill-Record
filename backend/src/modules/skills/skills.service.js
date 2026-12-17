
import prisma from "../../db.js";

// Get all active skills
export const getAllSkills = async () => {
  return await prisma.skill.findMany({
    where: {
      isActive: true,
    },
    orderBy: {
      name: "asc",
    },
  });
};

// Get one skill by ID
export const getSkillById = async (id) => {
  const skill = await prisma.skill.findUnique({
    where: { id },
  });

  if (!skill || !skill.isActive) {
    const error = new Error("Skill not found");
    error.statusCode = 404;
    throw error;
  }

  return skill;
};

// Create a new skill (ADMIN)
export const createSkillService = async (data) => {
  try {
    return await prisma.skill.create({
      data: {
        name: data.name,
        type: data.type,
        description: data.description,
      },
    });
  } catch (error) {
    if (error.code === "P2002") {
      const duplicateError = new Error("Skill name already exists");
      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;
  }
};

// Update an existing skill (ADMIN)
export const updateSkillService = async (id, data) => {
  const existingSkill = await prisma.skill.findUnique({
    where: { id },
  });

  if (!existingSkill) {
    const error = new Error("Skill not found");
    error.statusCode = 404;
    throw error;
  }

  try {
    return await prisma.skill.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.type !== undefined && { type: data.type }),
        ...(data.description !== undefined && {
          description: data.description,
        }),
        ...(data.isActive !== undefined && {
          isActive: data.isActive,
        }),
      },
    });
  } catch (error) {
    if (error.code === "P2002") {
      const duplicateError = new Error("Skill name already exists");
      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;
  }
};

// Deactivate a skill (ADMIN)
export const deactivateSkillService = async (id) => {
  const existingSkill = await prisma.skill.findUnique({
    where: { id },
  });

  if (!existingSkill || !existingSkill.isActive) {
    const error = new Error("Skill not found or already inactive");
    error.statusCode = 404;
    throw error;
  }

  return await prisma.skill.update({
    where: { id },
    data: {
      isActive: false,
    },
  });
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

// Get skills of the logged-in student
export const getMySkillsService = async (userId) => {
  const profile = await getStudentProfile(userId);

  return await prisma.studentSkill.findMany({
    where: {
      studentProfileId: profile.id,
      skill: {
        isActive: true,
      },
    },
    include: {
      skill: true,
    },
    orderBy: {
      skill: {
        name: "asc",
      },
    },
  });
};

// Replace student's selected skills
export const updateMySkillsService = async (userId, skillIds) => {
  const profile = await getStudentProfile(userId);

  const uniqueSkillIds = [...new Set(skillIds)];

  const activeSkills = await prisma.skill.findMany({
    where: {
      id: { in: uniqueSkillIds },
      isActive: true,
    },
    select: {
      id: true,
    },
  });

  if (activeSkills.length !== uniqueSkillIds.length) {
    const error = new Error(
      "One or more skills do not exist or are inactive"
    );
    error.statusCode = 400;
    throw error;
  }

  return await prisma.$transaction(async (tx) => {
    await tx.studentSkill.deleteMany({
      where: {
        studentProfileId: profile.id,
      },
    });

    if (uniqueSkillIds.length > 0) {
      await tx.studentSkill.createMany({
        data: uniqueSkillIds.map((skillId) => ({
          studentProfileId: profile.id,
          skillId,
        })),
      });
    }

    return await tx.studentSkill.findMany({
      where: {
        studentProfileId: profile.id,
      },
      include: {
        skill: true,
      },
      orderBy: {
        skill: {
          name: "asc",
        },
      },
    });
  });
};
