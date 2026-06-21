import { useEffect, useState } from "react";

const emptyForm = {
  title: "",
  description: "",
  due_date: "",
  priority: "Medium",
  status: "Not Started",
  estimated_hours: "1",
  course_id: "",
};

export default function AssignmentForm({ courses, assignment, onSubmit, onCancel }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    setForm(
      assignment
        ? { ...assignment, course_id: String(assignment.course_id) }
        : { ...emptyForm, course_id: courses[0] ? String(courses[0].id) : "" },
    );
  }, [assignment, courses]);

  const handleChange = ({ target }) => {
    setForm((current) => ({ ...current, [target.name]: target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const success = await onSubmit({
      ...form,
      course_id: Number(form.course_id),
      estimated_hours: Number(form.estimated_hours),
    });
    if (success) onCancel();
  };

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      <label className="field full">
        Assignment title
        <input name="title" value={form.title} onChange={handleChange} required />
      </label>
      <label className="field full">
        Description
        <textarea name="description" value={form.description} onChange={handleChange} rows="3" />
      </label>
      <label className="field">
        Course
        <select name="course_id" value={form.course_id} onChange={handleChange} required>
          {courses.map((course) => <option value={course.id} key={course.id}>{course.name}</option>)}
        </select>
      </label>
      <label className="field">
        Due date
        <input type="date" name="due_date" value={form.due_date} onChange={handleChange} required />
      </label>
      <label className="field">
        Priority
        <select name="priority" value={form.priority} onChange={handleChange}>
          <option>Low</option><option>Medium</option><option>High</option>
        </select>
      </label>
      <label className="field">
        Status
        <select name="status" value={form.status} onChange={handleChange}>
          <option>Not Started</option><option>In Progress</option><option>Completed</option>
        </select>
      </label>
      <label className="field full">
        Estimated hours
        <input type="number" min="0.5" step="0.5" name="estimated_hours" value={form.estimated_hours} onChange={handleChange} required />
      </label>
      <div className="form-actions full">
        <button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>
        <button className="primary-button">{assignment ? "Save changes" : "Add assignment"}</button>
      </div>
    </form>
  );
}

