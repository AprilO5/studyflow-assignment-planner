import { useMemo, useState } from "react";
import AssignmentCard from "../components/AssignmentCard";
import AssignmentForm from "../components/AssignmentForm";
import Modal from "../components/Modal";
import PageHeader from "../components/PageHeader";
import { usePlanner } from "../context/PlannerContext";

export default function AssignmentsPage() {
  const { assignments, courses, loading, error, createAssignment, updateAssignment, deleteAssignment } = usePlanner();
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  const filtered = useMemo(() => assignments.filter((assignment) => {
    const matchesSearch = `${assignment.title} ${assignment.course.name}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (status === "All" || assignment.status === status);
  }), [assignments, search, status]);

  const closeForm = () => { setShowForm(false); setEditing(null); };
  const openEdit = (assignment) => { setEditing(assignment); setShowForm(true); };

  return (
    <>
      <PageHeader
        eyebrow="Workload"
        title="Assignments"
        description="Keep every deadline, priority, and next step in one calm place."
        action={<button className="primary-button" onClick={() => setShowForm(true)}>+ Add assignment</button>}
      />

      {error && <div className="state-card error-card">{error}</div>}
      <section className="filter-bar">
        <input aria-label="Search assignments" placeholder="Search assignments or courses…" value={search} onChange={(event) => setSearch(event.target.value)} />
        <select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option>All</option><option>Not Started</option><option>In Progress</option><option>Completed</option>
        </select>
        <span>{filtered.length} result{filtered.length === 1 ? "" : "s"}</span>
      </section>

      {loading ? <div className="state-card">Loading assignments…</div> : (
        <section className="assignment-grid">
          {filtered.map((assignment) => (
            <AssignmentCard key={assignment.id} assignment={assignment} onEdit={openEdit} onDelete={deleteAssignment} />
          ))}
          {!filtered.length && <div className="state-card">No assignments match those filters.</div>}
        </section>
      )}

      {showForm && (
        <Modal title={editing ? "Edit assignment" : "Add an assignment"} onClose={closeForm}>
          <AssignmentForm
            courses={courses}
            assignment={editing}
            onCancel={closeForm}
            onSubmit={(data) => editing ? updateAssignment(editing.id, data) : createAssignment(data)}
          />
        </Modal>
      )}
    </>
  );
}

