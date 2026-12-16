
import prisma from "../../db.js";

// Get all active categories
export const getAllCategories = async () => {
  return await prisma.recordCategory.findMany({
    where: {
      isActive: true,
    },
    orderBy: {
      name: "asc",
    },
  });
};

// Get one category by ID
export const getCategoryById = async (id) => {
  const category = await prisma.recordCategory.findUnique({
    where: { id },
  });

  if (!category || !category.isActive) {
    const error = new Error("Category not found");
    error.statusCode = 404;
    throw error;
  }

  return category;
};

// Create a new category
export const createCategoryService = async (data) => {
  try {
    return await prisma.recordCategory.create({
      data: {
        name: data.name,
        description: data.description,
      },
    });
  } catch (error) {
    if (error.code === "P2002") {
      const duplicateError = new Error(
        "Category name already exists"
      );
      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;
  }
};

// Update an existing category
export const updateCategoryService = async (id, data) => {
  const existingCategory = await prisma.recordCategory.findUnique({
    where: { id },
  });

  if (!existingCategory) {
    const error = new Error("Category not found");
    error.statusCode = 404;
    throw error;
  }

  try {
    return await prisma.recordCategory.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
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
      const duplicateError = new Error(
        "Category name already exists"
      );
      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;
  }
};

// Deactivate a category
export const deactivateCategoryService = async (id) => {
  const existingCategory = await prisma.recordCategory.findUnique({
    where: { id },
  });

  if (!existingCategory || !existingCategory.isActive) {
    const error = new Error("Category not found or already inactive");
    error.statusCode = 404;
    throw error;
  }

  return await prisma.recordCategory.update({
    where: { id },
    data: {
      isActive: false,
    },
  });
};
