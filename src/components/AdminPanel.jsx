import React, { useState } from "react";

function AdminPanel({ apiBase, token, onCourseCreated }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAddCourse = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    try {
      const response = await fetch(`${apiBase}/api/courses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, description }),
      });
      const data = await response.json();
      if (!response.ok) {
        alert(data.message || "Failed to create course");
        return;
      }
      setTitle("");
      setDescription("");
      onCourseCreated(data);
      alert("Course created successfully");
    } catch (error) {
      alert("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="admin-panel">
      <h2>Admin Panel</h2>
      <p>Use this section to add new courses as an administrator.</p>
      <form className="form" onSubmit={handleAddCourse}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Course title"
          required
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Course description"
          rows={4}
        />
        <button type="submit" disabled={loading}>
          {loading ? "Adding course..." : "Add Course"}
        </button>
      </form>
    </section>
  );
}

export default AdminPanel;
