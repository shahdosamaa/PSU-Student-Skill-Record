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
      <Route path="/" element={<LandingPage />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/profile" element={<Profile />} />
      <Route path="/edit-profile" element={<EditProfile />} />

      <Route path="/my-records" element={<MyRecords />} />
      <Route path="/add-record" element={<AddRecord />} />
      <Route path="/edit-record/:id" element={<EditRecord />} />

      <Route path="/my-skills" element={<MySkills />} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;
