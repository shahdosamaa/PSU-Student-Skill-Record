
import { Routes, Route } from "react-router-dom";
import LandingPage from "../pages/public/LandingPage";

function PlaceholderPage({ title }) {
  return (
    <div style={{ padding: "60px", textAlign: "center" }}>
      <h1>{title}</h1>
      <p>This page is under development.</p>
    </div>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route
        path="/login"
        element={<PlaceholderPage title="Login" />}
      />

      <Route
        path="/register"
        element={<PlaceholderPage title="Register" />}
      />

      <Route
        path="*"
        element={<PlaceholderPage title="404 - Page Not Found" />}
      />
    </Routes>
  );
}

export default AppRoutes;
