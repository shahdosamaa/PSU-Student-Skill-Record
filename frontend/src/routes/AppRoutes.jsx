import { Routes, Route } from "react-router-dom";

import LandingPage from "../pages/public/LandingPage";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

import Profile from "../pages/student/Profile";
import EditProfile from "../pages/student/EditProfile";
import MyRecords from "../pages/student/records/MyRecords";
import AddRecord from "../pages/student/records/AddRecord";
import EditRecord from "../pages/student/records/EditRecord";
import MySkills from "../pages/student/skills/MySkills";
import StudentDashboard from "../pages/student/dashboard/StudentDashboard";

import AdminDashboard from "../pages/admin/AdminDashboard";
import StudentsManagement from "../pages/admin/students/StudentsManagement";
import PendingRecords from "../pages/admin/pending-records/PendingRecords";
import CategoriesManagement from "../pages/admin/categories/CategoriesManagement";

import ProtectedRoute from "./ProtectedRoute";

function NotFoundPage() {
  return (
    <main className="not-found-page">
      <h1>404</h1>
      <h2>Page Not Found</h2>
      <p>The page you are looking for does not exist.</p>
    </main>
  );
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Student Pages */}
      <Route element={<ProtectedRoute allowedRoles={["STUDENT"]} />}>
        <Route path="/student-dashboard" element={<StudentDashboard />} />

        <Route path="/profile" element={<Profile />} />
        <Route path="/edit-profile" element={<EditProfile />} />

        <Route path="/my-records" element={<MyRecords />} />
        <Route path="/add-record" element={<AddRecord />} />
        <Route path="/edit-record/:id" element={<EditRecord />} />

        <Route path="/my-skills" element={<MySkills />} />
      </Route>

      {/* Admin Pages */}
      <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
        <Route path="/admin-dashboard" element={<AdminDashboard />} />

        <Route path="/admin/students" element={<StudentsManagement />} />

        <Route path="/admin/pending-records" element={<PendingRecords />} />

        <Route path="/admin/categories" element={<CategoriesManagement />} />
      </Route>

      {/* Not Found */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;
