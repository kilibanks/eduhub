// src/components/admin/UsersTab.jsx
import { useEffect, useState } from "react";
import { fetchUsers, updateUserRole } from "../../api/adminApi";

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-KE", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function UsersTab() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const load = () => {
    setLoading(true);
    fetchUsers()
      .then(setUsers)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleRoleChange = async (id, newRole) => {
    setUpdatingId(id);
    try {
      await updateUserRole(id, newRole);
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, role: newRole } : u))
      );
    } catch (err) {
      alert(`Couldn't update role: ${err.message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1>Members</h1>
          <p>Every account registered on KILI EDU, newest first.</p>
        </div>
      </div>

      {loading && <div className="admin-state">Loading members…</div>}
      {error && <div className="admin-state admin-state--error">{error}</div>}

      {!loading && !error && users.length === 0 && (
        <div className="admin-state">No one has registered yet.</div>
      )}

      {!loading && !error && users.length > 0 && (
        <div className="ledger">
          <div
            className="ledger__row is-header"
            style={{ gridTemplateColumns: "1fr 1.4fr 100px 110px 140px" }}
          >
            <span>Name</span>
            <span>Email</span>
            <span>Role</span>
            <span>Joined</span>
            <span>Set role</span>
          </div>
          {users.map((u) => (
            <div
              key={u.id}
              className={`ledger__row ${
                u.role === "admin" ? "status-verified" : ""
              }`}
              style={{ gridTemplateColumns: "1fr 1.4fr 100px 110px 140px" }}
            >
              <span className="ledger__cell--main">{u.name}</span>
              <span className="ledger__cell--mono">{u.email}</span>
              <span>
                <span className={`pill pill--${u.role}`}>{u.role}</span>
              </span>
              <span className="ledger__cell--mono">
                {formatDate(u.createdAt)}
              </span>
              <select
                className="role-select"
                value={u.role}
                disabled={updatingId === u.id}
                onChange={(e) => handleRoleChange(u.id, e.target.value)}
              >
                <option value="user">user</option>
                <option value="admin">admin</option>
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
