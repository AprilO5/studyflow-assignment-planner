import { useState } from "react";

export default function SessionForm({ assignments, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    assignment_id: assignments[0] ? String(assignments[0].id) : "",
    scheduled_for: "",
    duration_minutes: "60",
    notes: "",
  });

  const handleChange = ({ target }) =>
    setForm((current) => ({ ...current, [target.name]: target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const success = await onSubmit({
      ...form,
      assignment_id: Number(form.assignment_id),
      duration_minutes: Number(form.duration_minutes),
    });
    if (success) onCancel();
  };

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      <label className="field full">
        Assignment
        <select name="assignment_id" value={form.assignment_id} onChange={handleChange} required>
          {assignments.map((assignment) => <option value={assignment.id} key={assignment.id}>{assignment.title}</option>)}
        </select>
      </label>
      <label className="field">
        Date and time
        <input type="datetime-local" name="scheduled_for" value={form.scheduled_for} onChange={handleChange} required />
      </label>
      <label className="field">
        Minutes
        <input type="number" min="15" step="15" name="duration_minutes" value={form.duration_minutes} onChange={handleChange} required />
      </label>
      <label className="field full">
        Study goal
        <textarea name="notes" value={form.notes} onChange={handleChange} rows="3" placeholder="What do you want to finish?" />
      </label>
      <div className="form-actions full">
        <button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>
        <button className="primary-button">Schedule session</button>
      </div>
    </form>
  );
}

