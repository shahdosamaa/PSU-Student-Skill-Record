
import prisma from "../../db.js";

// Get all faculties
export const getAllFacultiesService = async () => {
  return await prisma.faculty.findMany({
    select: {
      id: true,
      name: true,
    },
    orderBy: {
      name: "asc",
    },
  });
};

// Get one faculty with its departments
export const getFacultyByIdService = async (facultyId) => {
  const faculty = await prisma.faculty.findUnique({
    where: {
      id: facultyId,
    },
    select: {
      id: true,
      name: true,
      departments: {
        select: {
          id: true,
          name: true,
        },
        orderBy: {
          name: "asc",
        },
      },
    },
  });

  if (!faculty) {
    const error = new Error("Faculty not found");
    error.statusCode = 404;
    throw error;
  }

  return faculty;
};

// Get departments belonging to a specific faculty
export const getFacultyDepartmentsService = async (facultyId) => {
  const faculty = await prisma.faculty.findUnique({
    where: {
      id: facultyId,
    },
    select: {
      id: true,
    },
  });

  if (!faculty) {
    const error = new Error("Faculty not found");
    error.statusCode = 404;
    throw error;
  }

  return await prisma.department.findMany({
    where: {
      facultyId,
    },
    select: {
      id: true,
      name: true,
      facultyId: true,
    },
    orderBy: {
      name: "asc",
    },
  });
};
