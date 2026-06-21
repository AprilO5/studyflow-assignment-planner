import { useState } from "react";
import PageHeader from "../components/PageHeader";
import { usePlanner } from "../context/PlannerContext";

export default function CoursesPage() {
  const { courses, loading, error, createCourse, updateCourse, deleteCourse } = usePlanner();
  const [form, setForm] = useState({ name: "", code: "", color: "#7357f5" });
  const [editingId, setEditingId] = useState(null);

  const submit = async (event) => {
    event.preventDefault();
    const success = editingId
      ? await updateCourse(editingId, form)
      : await createCourse(form);
    if (success) setForm({ name: "", code: "", color: "#7357f5" });
    if (success) setEditingId(null);
  };

  const startEdit = (course) => {
    setEditingId(course.id);
    setForm({ name: course.name, code: course.code, color: course.color });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ name: "", code: "", color: "#7357f5" });
  };

  return (
    <>
      <PageHeader eyebrow="Organization" title="Courses" description="Group assignments by class so priorities stay easy to understand." />
      {error && <div className="state-card error-card">{error}</div>}
      <div className="course-layout">
        <section>
          <div className="section-heading"><div><p className="eyebrow">Current term</p><h2>Your courses</h2></div></div>
          <div className="course-grid">
            {loading ? <div className="state-card">Loading courses…</div> : courses.map((course) => (
              <article className="course-card" key={course.id} style={{ "--course-color": course.color }}>
                <span className="course-icon">{course.code.slice(0, 2)}</span>
                <div><p className="eyebrow">{course.code}</p><h3>{course.name}</h3><span>{course.assignment_count} assignments</span></div>
                <div className="course-actions">
                  <button className="text-button" onClick={() => startEdit(course)}>Edit</button>
                  <button className="text-button danger" onClick={() => deleteCourse(course.id)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        </section>
        <form className="side-form" onSubmit={submit}>
          <p className="eyebrow">{editingId ? "Edit course" : "New course"}</p>
          <h2>{editingId ? "Update class" : "Add a class"}</h2>
          <label className="field">Course name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
          <label className="field">Course code<input value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} required /></label>
          <label className="field">Color<input type="color" value={form.color} onChange={(event) => setForm({ ...form, color: event.target.value })} /></label>
          <button className="primary-button">{editingId ? "Save course" : "Add course"}</button>
          {editingId && <button type="button" className="secondary-button" onClick={cancelEdit}>Cancel edit</button>}
        </form>
      </div>
    </>
  );
}
