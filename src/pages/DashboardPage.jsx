import { Link } from "react-router-dom";
import AssignmentCard from "../components/AssignmentCard";
import PageHeader from "../components/PageHeader";
import { usePlanner } from "../context/PlannerContext";

export default function DashboardPage() {
  const { dashboard, loading, error, user } = usePlanner();
  const todayLabel = new Date().toLocaleDateString([], {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  if (loading) return <div className="state-card">Loading your study plan…</div>;
  if (error) return <div className="state-card error-card">{error}</div>;

  const completion = dashboard.total_assignments
    ? Math.round((dashboard.completed_assignments / dashboard.total_assignments) * 100)
    : 0;

  return (
    <>
      <PageHeader
        eyebrow={todayLabel}
        title={`Good afternoon, ${user.name.split(" ")[0]}.`}
        description="Here is the clearest path through your workload today."
        action={<Link className="primary-button" to="/assignments">View assignments</Link>}
      />

      <section className="hero-panel">
        <div>
          <p className="eyebrow light">This week's focus</p>
          <h2>Make progress visible.</h2>
          <p>You have {dashboard.due_this_week} active assignment{dashboard.due_this_week === 1 ? "" : "s"} due in the next seven days.</p>
        </div>
        <div className="progress-ring" style={{ "--progress": `${completion * 3.6}deg` }}>
          <div><strong>{completion}%</strong><span>complete</span></div>
        </div>
      </section>

      <section className="stat-grid">
        <div className="stat-card"><span>All assignments</span><strong>{dashboard.total_assignments}</strong><small>Across every course</small></div>
        <div className="stat-card"><span>Due this week</span><strong>{dashboard.due_this_week}</strong><small>Worth planning now</small></div>
        <div className="stat-card warning"><span>Overdue</span><strong>{dashboard.overdue}</strong><small>Needs attention</small></div>
        <div className="stat-card success"><span>Completed</span><strong>{dashboard.completed_assignments}</strong><small>Keep the momentum</small></div>
      </section>

      <div className="dashboard-columns">
        <section>
          <div className="section-heading"><div><p className="eyebrow">Priority list</p><h2>Coming up next</h2></div><Link to="/assignments">See all</Link></div>
          <div className="stack-list">
            {dashboard.upcoming_assignments.length ? dashboard.upcoming_assignments.map((assignment) => (
              <AssignmentCard key={assignment.id} assignment={assignment} compact />
            )) : <div className="state-card">No active assignments. Nicely done.</div>}
          </div>
        </section>
        <section>
          <div className="section-heading"><div><p className="eyebrow">Time blocked</p><h2>Study sessions</h2></div><Link to="/study-plan">Plan time</Link></div>
          <div className="session-list">
            {dashboard.upcoming_sessions.length ? dashboard.upcoming_sessions.map((session) => (
              <article className="session-row" key={session.id}>
                <span className="session-dot" style={{ background: session.course_color }} />
                <div><strong>{session.assignment_title}</strong><span>{new Date(session.scheduled_for).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" })}</span></div>
                <b>{session.duration_minutes}m</b>
              </article>
            )) : <div className="state-card">No study sessions scheduled yet.</div>}
          </div>
        </section>
      </div>
    </>
  );
}
