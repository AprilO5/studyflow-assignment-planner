import StatusPill from "./StatusPill";

function dueLabel(days) {
  if (days < 0) return `${Math.abs(days)} day${days === -1 ? "" : "s"} overdue`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `Due in ${days} days`;
}

export default function AssignmentCard({ assignment, onEdit, onDelete, compact = false }) {
  return (
    <article className={`assignment-card ${compact ? "compact" : ""}`}>
      <div className="course-line">
        <span style={{ background: assignment.course.color }} />
        {assignment.course.name}
      </div>
      <div className="assignment-card-heading">
        <h3>{assignment.title}</h3>
        <span className={`priority priority-${assignment.priority.toLowerCase()}`}>
          {assignment.priority}
        </span>
      </div>
      {!compact && <p>{assignment.description || "No description added yet."}</p>}
      <div className="assignment-meta">
        <StatusPill status={assignment.status} />
        <span className={assignment.days_until_due < 0 && assignment.status !== "Completed" ? "overdue-text" : ""}>
          {assignment.status === "Completed" ? "Finished" : dueLabel(assignment.days_until_due)}
        </span>
        {!compact && <span>{assignment.estimated_hours} hr estimate</span>}
      </div>
      {!compact && (
        <div className="card-actions">
          <button className="text-button" onClick={() => onEdit(assignment)}>Edit</button>
          <button className="text-button danger" onClick={() => onDelete(assignment.id)}>Delete</button>
        </div>
      )}
    </article>
  );
}
