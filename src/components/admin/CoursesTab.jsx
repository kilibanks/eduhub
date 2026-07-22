// src/components/admin/CoursesTab.jsx
import { useEffect, useState } from "react";
import { fetchCourses, createCourse } from "../../api/adminApi";

export default function CoursesTab({ onSelectCourse }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "" });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    fetchCourses()
      .then(setCourses)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createCourse(form);
      setForm({ title: "", description: "" });
      setShowForm(false);
      load();
    } catch (err) {
      alert(`Couldn't create course: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1>Courses</h1>
          <p>What's currently offered on KILI EDU.</p>
        </div>
        <button className="admin-btn" onClick={() => setShowForm(true)}>
          + New course
        </button>
      </div>

      {loading && <div className="admin-state">Loading courses…</div>}
      {error && <div className="admin-state admin-state--error">{error}</div>}

      {!loading && !error && courses.length === 0 && (
        <div className="admin-state">No courses yet — create the first one.</div>
      )}

      {!loading && !error && courses.length > 0 && (
        <div className="ledger">
          <div
            className="ledger__row is-header"
            style={{ gridTemplateColumns: "1fr 2fr 130px" }}
          >
            <span>Title</span>
            <span>Description</span>
            <span>Modules</span>
          </div>
          {courses.map((c) => (
            <div
              key={c.id}
              className="ledger__row"
              style={{ gridTemplateColumns: "1fr 2fr 130px" }}
            >
              <span className="ledger__cell--main">{c.title}</span>
              <span style={{ color: "var(--text-muted)" }}>
                {c.description}
              </span>
              <button
                className="admin-btn admin-btn--ghost"
                onClick={() => onSelectCourse(c)}
              >
                View modules
              </button>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="admin-overlay" onClick={() => setShowForm(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <h2>New course</h2>
            <form onSubmit={handleCreate}>
              <div className="admin-field">
                <label>Title</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  placeholder="e.g. Intro to Zero Trust Security"
                />
              </div>
              <div className="admin-field">
                <label>Description</label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="What will students learn?"
                />
              </div>
              <div className="admin-modal__actions">
                <button
                  type="button"
                  className="admin-btn admin-btn--ghost"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button className="admin-btn" disabled={saving}>
                  {saving ? "Saving…" : "Create course"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
