import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { plannerApi } from "../api/plannerApi";

const PlannerContext = createContext(null);

export function PlannerProvider({ children }) {
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!user) {
      setCourses([]);
      setAssignments([]);
      setSessions([]);
      setDashboard(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const [courseData, assignmentData, sessionData, dashboardData] =
        await Promise.all([
          plannerApi.getCourses(),
          plannerApi.getAssignments(),
          plannerApi.getStudySessions(),
          plannerApi.getDashboard(),
        ]);
      setCourses(courseData);
      setAssignments(assignmentData);
      setSessions(sessionData);
      setDashboard(dashboardData);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    async function checkSession() {
      try {
        const currentUser = await plannerApi.getCurrentUser();
        setUser(currentUser);
      } catch {
        setUser(null);
      } finally {
        setAuthChecked(true);
      }
    }
    checkSession();
  }, []);

  useEffect(() => {
    if (authChecked) refresh();
  }, [authChecked, refresh]);

  const runMutation = async (mutation) => {
    setError("");
    try {
      await mutation();
      await refresh();
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    }
  };

  const value = {
    user,
    authChecked,
    courses,
    assignments,
    sessions,
    dashboard,
    loading,
    error,
    clearError: () => setError(""),
    login: async (credentials) => {
      setError("");
      try {
        const loggedInUser = await plannerApi.login(credentials);
        setUser(loggedInUser);
        return true;
      } catch (requestError) {
        setError(requestError.message);
        return false;
      }
    },
    signup: async (credentials) => {
      setError("");
      try {
        const newUser = await plannerApi.signup(credentials);
        setUser(newUser);
        return true;
      } catch (requestError) {
        setError(requestError.message);
        return false;
      }
    },
    logout: async () => {
      await plannerApi.logout();
      setUser(null);
      setCourses([]);
      setAssignments([]);
      setSessions([]);
      setDashboard(null);
    },
    createCourse: (course) => runMutation(() => plannerApi.createCourse(course)),
    updateCourse: (id, updates) =>
      runMutation(() => plannerApi.updateCourse(id, updates)),
    deleteCourse: (id) => runMutation(() => plannerApi.deleteCourse(id)),
    createAssignment: (assignment) =>
      runMutation(() => plannerApi.createAssignment(assignment)),
    updateAssignment: (id, updates) =>
      runMutation(() => plannerApi.updateAssignment(id, updates)),
    deleteAssignment: (id) =>
      runMutation(() => plannerApi.deleteAssignment(id)),
    createSession: (session) =>
      runMutation(() => plannerApi.createStudySession(session)),
    updateSession: (id, updates) =>
      runMutation(() => plannerApi.updateStudySession(id, updates)),
    deleteSession: (id) =>
      runMutation(() => plannerApi.deleteStudySession(id)),
  };

  return (
    <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>
  );
}

export function usePlanner() {
  const context = useContext(PlannerContext);
  if (!context) throw new Error("usePlanner must be used inside PlannerProvider.");
  return context;
}
