
import prisma from "../src/db.js";

const universityData = [
  {
    faculty: "Faculty of Engineering",
    departments: [
      "Marine and Naval Architecture Engineering",
      "Mechanical Power Engineering",
      "Production and Mechanical Design Engineering",
      "Architecture and Urban Planning",
      "Civil Engineering",
      "Electrical Power and Machines Engineering",
      "Computer and Control Engineering",
      "Electronics and Communications Engineering",
      "Chemical Engineering",
      "Engineering Mathematics and Physics",
    ],
  },
  {
    faculty: "Faculty of Science",
    departments: [
      "Chemistry",
      "Physics",
      "Geology",
      "Botany",
      "Zoology",
      "Environmental Sciences",
      "Mathematics and Computer Science",
    ],
  },
  {
    faculty: "Faculty of Management Technology and Information Systems",
    departments: [
      "Information Systems and Technology",
      "Business Information Systems",
      "Statistics, Mathematics and Insurance",
      "Economics",
    ],
  },
  {
    faculty: "Faculty of Medicine",
    departments: [
      "Pathology",
      "Anatomy and Embryology",
      "Public Health",
      "Forensic Medicine",
      "Pharmacology",
      "Physiology",
      "Biochemistry",
      "Microbiology and Immunology",
      "Histology",
      "Obstetrics and Gynecology",
    ],
  },
  {
    faculty: "Faculty of Pharmacy",
    departments: [
      "Pharmaceutics",
      "Pharmacognosy",
      "Pharmacology and Toxicology",
      "Microbiology and Immunology",
      "Organic Chemistry",
      "Analytical Chemistry",
      "Biochemistry",
      "Pharmaceutical Chemistry",
      "Clinical Pharmacy",
    ],
  },
  {
    faculty: "Faculty of Nursing",
    departments: [
      "Obstetrics and Gynecological Nursing",
      "Pediatric Nursing",
      "Medical-Surgical Nursing",
      "Community Health Nursing",
      "Psychiatric and Mental Health Nursing",
      "Nursing Administration",
    ],
  },
  {
    faculty: "Faculty of Physical Therapy",
    departments: [],
  },
  {
    faculty: "Faculty of Commerce",
    departments: [
      "Accounting and Auditing",
      "Business Administration",
      "Statistics and Computer Science",
      "Economics",
      "Political Science",
      "Commercial Education",
      "Insurance",
    ],
  },
  {
    faculty: "Faculty of Education",
    departments: [
      "Curriculum and Instruction",
      "Educational Psychology",
      "Mental Health and Special Education",
      "Foundations of Education",
      "Comparative Education and Educational Administration",
    ],
  },
  {
    faculty: "Faculty of Specific Education",
    departments: [
      "Educational Technology and Computer Teacher Preparation",
      "Educational Media",
      "Home Economics",
      "Art Education",
      "Music Education",
      "Educational and Psychological Sciences",
    ],
  },
  {
    faculty: "Faculty of Sports Sciences",
    departments: [
      "Curriculum and Methods of Teaching Physical Education",
      "Health Sciences and Health Education",
      "Sports Management and Recreation",
      "Sports Training and Movement Sciences",
      "Racket Sports",
      "Track and Field",
      "Gymnastics and Sports Shows",
      "Aquatic Sports",
      "Individual Sports",
      "Biological Sciences and Sports Health",
      "Educational, Psychological and Social Sciences",
    ],
  },
  {
    faculty: "Faculty of Early Childhood Education",
    departments: [
      "Psychological Sciences",
      "Educational Sciences",
      "Basic Sciences",
    ],
  },
  {
    faculty: "Faculty of Arts",
    departments: [
      "Arabic Language and Literature",
      "English Language and Literature",
      "French Language and Literature",
      "History and Civilization",
      "Geography and Cartography",
      "Psychology",
      "Philosophy",
      "Sociology",
      "Archaeology",
    ],
  },
  {
    faculty: "Faculty of Law",
    departments: [
      "Public Law",
      "Private Law",
      "Criminal Law",
      "Civil Law",
      "Commercial Law",
      "Procedural Law",
      "International Law",
      "Islamic Law",
      "History and Philosophy of Law",
      "Economics and Public Finance",
    ],
  },
];

const seedUniversityData = async () => {
  let facultyCount = 0;
  let departmentCount = 0;

  for (const item of universityData) {
    const faculty = await prisma.faculty.upsert({
      where: {
        name: item.faculty,
      },
      update: {},
      create: {
        name: item.faculty,
      },
    });

    facultyCount++;

    for (const departmentName of item.departments) {
      await prisma.department.upsert({
        where: {
          facultyId_name: {
            facultyId: faculty.id,
            name: departmentName,
          },
        },
        update: {},
        create: {
          name: departmentName,
          facultyId: faculty.id,
        },
      });

      departmentCount++;
    }
  }

  console.log("University data seeded successfully!");
  console.log(`Faculties processed: ${facultyCount}`);
  console.log(`Departments processed: ${departmentCount}`);
};

seedUniversityData()
  .catch((error) => {
    console.error("Error seeding university data:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
