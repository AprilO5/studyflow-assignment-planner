import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import { PlannerProvider, usePlanner } from "./context/PlannerContext";
import AssignmentsPage from "./pages/AssignmentsPage";
import AuthPage from "./pages/AuthPage";
import CoursesPage from "./pages/CoursesPage";
import DashboardPage from "./pages/DashboardPage";
import StudyPlanPage from "./pages/StudyPlanPage";

export default function App() {
  return (
    <PlannerProvider>
      <AppRoutes />
    </PlannerProvider>
  );
}

function AppRoutes() {
  const { user, authChecked } = usePlanner();

  if (!authChecked) return <div className="state-card app-loading">Loading StudyFlow…</div>;

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<AuthPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/assignments" element={<AssignmentsPage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/study-plan" element={<StudyPlanPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
}
