import { useState } from "react";
import Modal from "../components/Modal";
import PageHeader from "../components/PageHeader";
import SessionForm from "../components/SessionForm";
import { usePlanner } from "../context/PlannerContext";

export default function StudyPlanPage() {
  const { assignments, sessions, loading, error, createSession, updateSession, deleteSession } = usePlanner();
  const [showForm, setShowForm] = useState(false);
  const activeAssignments = assignments.filter((item) => item.status !== "Completed");

  return (
    <>
      <PageHeader
        eyebrow="Focused work"
        title="Study plan"
        description="Turn a long assignment list into realistic blocks of focused time."
        action={<button className="primary-button" disabled={!activeAssignments.length} onClick={() => setShowForm(true)}>+ Schedule session</button>}
      />
      {error && <div className="state-card error-card">{error}</div>}
      {loading ? <div className="state-card">Loading study sessions…</div> : (
        <section className="timeline">
          {sessions.map((session) => (
            <article className={`timeline-item ${session.completed ? "done" : ""}`} key={session.id}>
              <div className="timeline-date">
                <strong>{new Date(session.scheduled_for).toLocaleDateString([], { month: "short", day: "numeric" })}</strong>
                <span>{new Date(session.scheduled_for).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>
              </div>
              <div className="timeline-card">
                <span className="session-dot" style={{ background: session.course_color }} />
                <div>
                  <p className="eyebrow">{session.course_name}</p>
                  <h3>{session.assignment_title}</h3>
                  <p>{session.notes || "Focused study session"}</p>
                </div>
                <strong>{session.duration_minutes} minutes</strong>
                <div className="card-actions">
                  <button className="text-button" onClick={() => updateSession(session.id, { completed: !session.completed })}>{session.completed ? "Mark active" : "Complete"}</button>
                  <button className="text-button danger" onClick={() => deleteSession(session.id)}>Delete</button>
                </div>
              </div>
            </article>
          ))}
          {!sessions.length && <div className="state-card">Your study plan is open. Schedule a session to get started.</div>}
        </section>
      )}
      {showForm && (
        <Modal title="Schedule study time" onClose={() => setShowForm(false)}>
          <SessionForm assignments={activeAssignments} onSubmit={createSession} onCancel={() => setShowForm(false)} />
        </Modal>
      )}
    </>
  );
}

