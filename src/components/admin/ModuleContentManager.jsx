// src/components/admin/ModuleContentManager.jsx
import { useEffect, useState } from "react";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const SERVER_ROOT = BASE_URL.replace(/\/api$/, "");

function getToken() {
  return localStorage.getItem("authToken");
}

async function fetchContent(moduleId) {
  const res = await fetch(`${BASE_URL}/modules/${moduleId}/content`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Error("Failed to load content");
  return res.json();
}

async function uploadContent(moduleId, formData) {
  const res = await fetch(`${BASE_URL}/modules/${moduleId}/content`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getToken()}` },
    body: formData, // multipart — don't set Content-Type, browser sets the boundary
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to add content");
  return data;
}

async function deleteContent(contentId) {
  const res = await fetch(`${BASE_URL}/modules/content/${contentId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Error("Failed to delete content");
}

const TYPE_OPTIONS = [
  { value: "video", label: "Video" },
  { value: "audio", label: "Audio" },
  { value: "image", label: "Image" },
  { value: "note", label: "Note (text)" },
];

export default function ModuleContentManager({ module }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [type, setType] = useState("video");
  const [title, setTitle] = useState("");
  const [sourceMode, setSourceMode] = useState("upload"); // "upload" | "link"
  const [file, setFile] = useState(null);
  const [externalUrl, setExternalUrl] = useState("");
  const [noteText, setNoteText] = useState("");

  const load = () => {
    setLoading(true);
    fetchContent(module.id)
      .then(setItems)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [module.id]);

  const resetForm = () => {
    setTitle("");
    setFile(null);
    setExternalUrl("");
    setNoteText("");
    setSourceMode("upload");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("type", type);
      formData.append("title", title);

      if (type === "note") {
        formData.append("noteText", noteText);
      } else if (sourceMode === "upload" && file) {
        formData.append("file", file);
      } else if (sourceMode === "link" && externalUrl) {
        formData.append("externalUrl", externalUrl);
      } else {
        alert("Please provide a file or a link.");
        setSaving(false);
        return;
      }

      await uploadContent(module.id, formData);
      resetForm();
      setShowForm(false);
      load();
    } catch (err) {
      alert(`Couldn't add content: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this content item?")) return;
    try {
      await deleteContent(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      alert(`Couldn't delete: ${err.message}`);
    }
  };

  return (
    <div style={{ marginTop: 24 }}>
      <div className="admin-header">
        <div>
          <h1 style={{ fontSize: 18 }}>Content for "{module.title}"</h1>
          <p>Videos, audio, images, and notes shown to students in this module.</p>
        </div>
        <button className="admin-btn" onClick={() => setShowForm(true)}>
          + Add content
        </button>
      </div>

      {loading && <div className="admin-state">Loading content…</div>}
      {error && <div className="admin-state admin-state--error">{error}</div>}

      {!loading && !error && items.length === 0 && (
        <div className="admin-state">
          No content yet — add a video, audio clip, image, or note.
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="ledger">
          <div
            className="ledger__row is-header"
            style={{ gridTemplateColumns: "90px 1fr 1.6fr 90px" }}
          >
            <span>Type</span>
            <span>Title</span>
            <span>Source</span>
            <span></span>
          </div>
          {items.map((item) => (
            <div
              key={item.id}
              className="ledger__row"
              style={{ gridTemplateColumns: "90px 1fr 1.6fr 90px" }}
            >
              <span>
                <span className="pill pill--user">{item.type}</span>
              </span>
              <span className="ledger__cell--main">{item.title}</span>
              <span style={{ color: "var(--text-muted)", fontSize: 13 }}>
                {item.type === "note" ? (
                  item.noteText.slice(0, 60) + (item.noteText.length > 60 ? "…" : "")
                ) : (
                  <a
                    href={
                      item.fileUrl ? `${SERVER_ROOT}${item.fileUrl}` : item.externalUrl
                    }
                    target="_blank"
                    rel="noreferrer"
                  >
                    {item.fileUrl ? "Uploaded file" : "External link"}
                  </a>
                )}
              </span>
              <button
                className="admin-btn admin-btn--ghost"
                onClick={() => handleDelete(item.id)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="admin-overlay" onClick={() => setShowForm(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <h2>Add content</h2>
            <form onSubmit={handleSubmit}>
              <div className="admin-field">
                <label>Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "9px 11px",
                    borderRadius: 6,
                    border: "1px solid var(--border)",
                  }}
                >
                  {TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-field">
                <label>Title</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Lecture: Identity verification basics"
                />
              </div>

              {type === "note" ? (
                <div className="admin-field">
                  <label>Note text</label>
                  <textarea
                    required
                    rows={5}
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Write the note content here…"
                  />
                </div>
              ) : (
                <>
                  <div className="admin-field">
                    <label>Source</label>
                    <div style={{ display: "flex", gap: 16, fontSize: 13 }}>
                      <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <input
                          type="radio"
                          checked={sourceMode === "upload"}
                          onChange={() => setSourceMode("upload")}
                        />
                        Upload file
                      </label>
                      <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <input
                          type="radio"
                          checked={sourceMode === "link"}
                          onChange={() => setSourceMode("link")}
                        />
                        Paste link
                      </label>
                    </div>
                  </div>

                  {sourceMode === "upload" ? (
                    <div className="admin-field">
                      <label>File</label>
                      <input
                        type="file"
                        accept={
                          type === "video"
                            ? "video/*"
                            : type === "audio"
                            ? "audio/*"
                            : "image/*"
                        }
                        onChange={(e) => setFile(e.target.files[0])}
                      />
                    </div>
                  ) : (
                    <div className="admin-field">
                      <label>URL</label>
                      <input
                        value={externalUrl}
                        onChange={(e) => setExternalUrl(e.target.value)}
                        placeholder="https://youtube.com/watch?v=..."
                      />
                    </div>
                  )}
                </>
              )}

              <div className="admin-modal__actions">
                <button
                  type="button"
                  className="admin-btn admin-btn--ghost"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button className="admin-btn" disabled={saving}>
                  {saving ? "Saving…" : "Add content"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
