import "dotenv/config";
import { test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../src/app.js";
import { generateToken } from "../src/utils/jwt.js";
import prisma from "../src/db.js";

const studentToken = generateToken(
  "01322735-fb12-44f4-a193-a61ed42e8c88",
  "STUDENT"
);

const adminToken = generateToken(
  "e469f043-12cf-4375-a9cd-4e51ba524066",
  "ADMIN"
);

test("GET / should return backend welcome message", async () => {
  const response = await request(app).get("/");

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(
    response.body.message,
    "Welcome to PSU Student Skill Record Backend"
  );
});

test("Dashboard should reject requests without a token", async () => {
  const response = await request(app).get(
    "/api/v1/dashboard/stats"
  );

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
});

test("Dashboard should reject students", async () => {
  const response = await request(app)
    .get("/api/v1/dashboard/stats")
    .set("Authorization", `Bearer ${studentToken}`);

  assert.equal(response.status, 403);
  assert.equal(response.body.success, false);
});

test("Dashboard should allow admins", async () => {
  const response = await request(app)
    .get("/api/v1/dashboard/stats")
    .set("Authorization", `Bearer ${adminToken}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.ok(response.body.data.users);
  assert.ok(response.body.data.records);
});

test("Student record creation, admin approval, and dashboard update", async () => {
  const testTitle = `Integration Test ${Date.now()}`;

  try {
    // 1. Get an existing active category
    const categoriesResponse = await request(app)
      .get("/api/v1/categories");

    assert.equal(categoriesResponse.status, 200);

    const category = categoriesResponse.body.data[0];

    assert.ok(category, "An active category is required");

    // 2. Get dashboard statistics before creating the record
    const beforeResponse = await request(app)
      .get("/api/v1/dashboard/stats")
      .set("Authorization", `Bearer ${adminToken}`);

    assert.equal(beforeResponse.status, 200);

    const before = beforeResponse.body.data.records;

    // 3. Student creates a new record
    const createResponse = await request(app)
      .post("/api/v1/records")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({
        categoryId: category.id,
        title: testTitle,
        organization: "Integration Testing",
        description: "Temporary record for integration testing",
        links: [],
        skillIds: [],
      });

    assert.equal(createResponse.status, 201);
    assert.equal(createResponse.body.success, true);
    assert.equal(createResponse.body.data.status, "PENDING");

    const recordId = createResponse.body.data.id;

    assert.ok(recordId);

    // 4. Admin checks pending records
    const pendingResponse = await request(app)
      .get("/api/v1/reviews/pending")
      .set("Authorization", `Bearer ${adminToken}`);

    assert.equal(pendingResponse.status, 200);

    const pendingRecord = pendingResponse.body.data.find(
      (record) => record.id === recordId
    );

    assert.ok(pendingRecord, "Record should appear in pending list");

    // 5. Admin approves the record
    const approveResponse = await request(app)
      .patch(`/api/v1/reviews/${recordId}/approve`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        comment: "Approved by integration test",
      });

    assert.equal(approveResponse.status, 200);
    assert.equal(approveResponse.body.data.status, "APPROVED");

    // 6. Check dashboard statistics after approval
    const afterResponse = await request(app)
      .get("/api/v1/dashboard/stats")
      .set("Authorization", `Bearer ${adminToken}`);

    assert.equal(afterResponse.status, 200);

    const after = afterResponse.body.data.records;

    assert.equal(after.total, before.total + 1);
    assert.equal(after.pending, before.pending);
    assert.equal(after.approved, before.approved + 1);

  } finally {
    // 7. Clean up the temporary test record
    await prisma.studentRecord.deleteMany({
      where: { title: testTitle },
    });
  }
});

test("Student record rejection and review history", async () => {
  const testTitle = `Rejection Test ${Date.now()}`;
  let recordId;

  try {
    // 1. Get an active category
    const categoriesResponse = await request(app)
      .get("/api/v1/categories");

    assert.equal(categoriesResponse.status, 200);

    const category = categoriesResponse.body.data[0];
    assert.ok(category);

    // 2. Get dashboard statistics before creating the record
    const beforeResponse = await request(app)
      .get("/api/v1/dashboard/stats")
      .set("Authorization", `Bearer ${adminToken}`);

    assert.equal(beforeResponse.status, 200);

    const before = beforeResponse.body.data.records;

    // 3. Student creates a record
    const createResponse = await request(app)
      .post("/api/v1/records")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({
        categoryId: category.id,
        title: testTitle,
        organization: "Integration Testing",
        description: "Temporary record for rejection testing",
        links: [],
        skillIds: [],
      });

    assert.equal(createResponse.status, 201);
    assert.equal(createResponse.body.data.status, "PENDING");

    recordId = createResponse.body.data.id;

    // 4. Admin rejects the record
    const rejectionComment =
      "Evidence is insufficient. Please provide valid evidence.";

    const rejectResponse = await request(app)
      .patch(`/api/v1/reviews/${recordId}/reject`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        comment: rejectionComment,
      });

    assert.equal(rejectResponse.status, 200);
    assert.equal(rejectResponse.body.data.status, "REJECTED");

    // 5. Check review history
    const historyResponse = await request(app)
      .get(`/api/v1/reviews/${recordId}/history`)
      .set("Authorization", `Bearer ${adminToken}`);

    assert.equal(historyResponse.status, 200);

    const review = historyResponse.body.data.find(
      (item) => item.recordId === recordId
    );

    assert.ok(review, "Review history should contain the rejection");
    assert.equal(review.newStatus, "REJECTED");
    assert.equal(review.comment, rejectionComment);

    // 6. Check dashboard statistics
    const afterResponse = await request(app)
      .get("/api/v1/dashboard/stats")
      .set("Authorization", `Bearer ${adminToken}`);

    assert.equal(afterResponse.status, 200);

    const after = afterResponse.body.data.records;

    assert.equal(after.total, before.total + 1);
    assert.equal(after.pending, before.pending);
    assert.equal(after.rejected, before.rejected + 1);

  } finally {
    // 7. Delete temporary test record and its related data
    if (recordId) {
      await prisma.studentRecord.deleteMany({
        where: { id: recordId },
      });
    }
  }
});

test("Admin can view users and update student account status", async () => {
  let studentId;
  let originalIsActive;

  try {
    // 1. Admin views all users
    const usersResponse = await request(app)
      .get("/api/v1/users")
      .set("Authorization", `Bearer ${adminToken}`);

    assert.equal(usersResponse.status, 200);
    assert.equal(usersResponse.body.success, true);

    const student = usersResponse.body.data.find(
      (user) => user.role === "STUDENT"
    );

    assert.ok(student, "A student account is required");

    studentId = student.id;
    originalIsActive = student.isActive;

    // 2. Deactivate student
    const deactivateResponse = await request(app)
      .patch(`/api/v1/users/${studentId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ isActive: false });

    assert.equal(deactivateResponse.status, 200);
    assert.equal(deactivateResponse.body.data.isActive, false);

    // 3. Activate student again
    const activateResponse = await request(app)
      .patch(`/api/v1/users/${studentId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ isActive: true });

    assert.equal(activateResponse.status, 200);
    assert.equal(activateResponse.body.data.isActive, true);

  } finally {
    // 4. Restore original account status
    if (studentId && typeof originalIsActive === "boolean") {
      await request(app)
        .patch(`/api/v1/users/${studentId}/status`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ isActive: originalIsActive });
    }
  }
});
