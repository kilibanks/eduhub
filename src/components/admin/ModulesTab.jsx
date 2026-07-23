// src/components/admin/ModulesTab.jsx
import { useEffect, useState } from "react";
import {
  fetchCourses,
  fetchModulesForCourse,
  createModule,
} from "../../api/adminApi";
import ModuleContentManager from "./ModuleContentManager";

export default function ModulesTab({ selectedCourse, onSelectCourse }) {
  const [courses, setCourses] = useState([]);
  const [modules, setModules] = useState([]);
  const [selectedModule, setSelectedModule] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", orderIndex: 1 });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchCourses().then(setCourses).catch(() => {});
  }, []);

  const loadModules = (courseId) => {
    if (!courseId) return;
    setLoading(true);
    fetchModulesForCourse(courseId)
      .then(setModules)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (selectedCourse) loadModules(selectedCourse.id);
  }, [selectedCourse]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createModule({ ...form, courseId: selectedCourse.id });
      setForm({ title: "", description: "", orderIndex: modules.length + 2 });
      setShowForm(false);
      loadModules(selectedCourse.id);
    } catch (err) {
      alert(`Couldn't create module: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1>Modules</h1>
          <p>
            {selectedCourse
              ? `Modules under "${selectedCourse.title}"`
              : "Pick a course to see its modules."}
          </p>
        </div>
        {selectedCourse && (
          <button className="admin-btn" onClick={() => setShowForm(true)}>
            + New module
          </button>
        )}
      </div>

      {!selectedCourse && (
        <div className="ledger">
          <div
            className="ledger__row is-header"
            style={{ gridTemplateColumns: "1fr 130px" }}
          >
            <span>Course</span>
            <span></span>
          </div>
          {courses.map((c) => (
            <div
              key={c.id}
              className="ledger__row"
              style={{ gridTemplateColumns: "1fr 130px" }}
            >
              <span className="ledger__cell--main">{c.title}</span>
              <button
                className="admin-btn admin-btn--ghost"
                onClick={() => onSelectCourse(c)}
              >
                Select
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedCourse && (
        <>
          <button
            className="admin-btn admin-btn--ghost"
            style={{ marginBottom: 16 }}
            onClick={() => onSelectCourse(null)}
          >
            ← Back to all courses
          </button>

          {loading && <div className="admin-state">Loading modules…</div>}
          {error && (
            <div className="admin-state admin-state--error">{error}</div>
          )}

          {!loading && !error && modules.length === 0 && (
            <div className="admin-state">
              No modules yet for this course — add the first one.
            </div>
          )}

          {!loading && !error && modules.length > 0 && (
            <div className="ledger">
              <div
                className="ledger__row is-header"
                style={{ gridTemplateColumns: "50px 1fr 2fr 110px" }}
              >
                <span>#</span>
                <span>Title</span>
                <span>Description</span>
                <span></span>
              </div>
              {modules.map((m) => (
                <div
                  key={m.id}
                  className="ledger__row"
                  style={{ gridTemplateColumns: "50px 1fr 2fr 110px" }}
                >
                  <span className="ledger__cell--mono">{m.orderIndex}</span>
                  <span className="ledger__cell--main">{m.title}</span>
                  <span style={{ color: "var(--text-muted)" }}>
                    {m.description}
                  </span>
                  <button
                    className="admin-btn admin-btn--ghost"
                    onClick={() =>
                      setSelectedModule(selectedModule?.id === m.id ? null : m)
                    }
                  >
                    {selectedModule?.id === m.id ? "Hide" : "Manage content"}
                  </button>
                </div>
              ))}
            </div>
          )}

          {selectedModule && <ModuleContentManager module={selectedModule} />}
        </>
      )}

      {showForm && (
        <div className="admin-overlay" onClick={() => setShowForm(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <h2>New module</h2>
            <form onSubmit={handleCreate}>
              <div className="admin-field">
                <label>Title</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  placeholder="e.g. Module 3: Policy Enforcement"
                />
              </div>
              <div className="admin-field">
                <label>Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="What does this module cover?"
                />
              </div>
              <div className="admin-field">
                <label>Order</label>
                <input
                  type="number"
                  min={1}
                  value={form.orderIndex}
                  onChange={(e) =>
                    setForm({ ...form, orderIndex: Number(e.target.value) })
                  }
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
                  {saving ? "Saving…" : "Create module"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
