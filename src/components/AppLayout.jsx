import { NavLink } from "react-router-dom";
import { usePlanner } from "../context/PlannerContext";

const links = [
  { to: "/", label: "Dashboard", icon: "⌂" },
  { to: "/assignments", label: "Assignments", icon: "✓" },
  { to: "/study-plan", label: "Study plan", icon: "◷" },
  { to: "/courses", label: "Courses", icon: "▦" },
];

export default function AppLayout({ children }) {
  const { user, logout } = usePlanner();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink to="/" className="brand">
          <span className="brand-mark">S</span>
          <span>
            <strong>StudyFlow</strong>
            <small>Assignment planner</small>
          </span>
        </NavLink>

        <nav aria-label="Main navigation">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              <span>{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-note">
          <span>Weekly focus</span>
          <strong>One step at a time.</strong>
          <p>Plan the work, then make room to do it.</p>
          <small>Signed in as {user.name}</small>
          <button className="logout-button" onClick={logout}>Log out</button>
        </div>
      </aside>

      <main className="main-content">{children}</main>
    </div>
  );
}
