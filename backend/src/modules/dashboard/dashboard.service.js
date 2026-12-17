
import prisma from "../../db.js";

export const getDashboardStats = async () => {
  const [
    totalUsers,
    totalStudents,
    totalAdmins,
    activeUsers,
    inactiveUsers,
    activeStudents,
    inactiveStudents,
    totalRecords,
    pendingRecords,
    approvedRecords,
    rejectedRecords,
    totalCategories,
    totalSkills,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.user.count({ where: { role: "ADMIN" } }),
    prisma.user.count({ where: { isActive: true } }),
    prisma.user.count({ where: { isActive: false } }),
    prisma.user.count({
      where: { role: "STUDENT", isActive: true },
    }),
    prisma.user.count({
      where: { role: "STUDENT", isActive: false },
    }),
    prisma.studentRecord.count(),
    prisma.studentRecord.count({ where: { status: "PENDING" } }),
    prisma.studentRecord.count({ where: { status: "APPROVED" } }),
    prisma.studentRecord.count({ where: { status: "REJECTED" } }),
    prisma.recordCategory.count(),
    prisma.skill.count(),
  ]);

  return {
    users: {
      total: totalUsers,
      students: totalStudents,
      admins: totalAdmins,
      active: activeUsers,
      inactive: inactiveUsers,
    },
    students: {
      active: activeStudents,
      inactive: inactiveStudents,
    },
    records: {
      total: totalRecords,
      pending: pendingRecords,
      approved: approvedRecords,
      rejected: rejectedRecords,
    },
    categories: {
      total: totalCategories,
    },
    skills: {
      total: totalSkills,
    },
  };
};
