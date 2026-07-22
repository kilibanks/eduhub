// src/components/admin/CertificatesTab.jsx
import { useEffect, useState } from "react";
import { fetchAllCertificates } from "../../api/adminApi";

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-KE", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function CertificatesTab() {
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAllCertificates()
      .then(setCerts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1>Certificates</h1>
          <p>Every certificate issued so far, most recent first.</p>
        </div>
      </div>

      {loading && <div className="admin-state">Loading certificates…</div>}
      {error && <div className="admin-state admin-state--error">{error}</div>}

      {!loading && !error && certs.length === 0 && (
        <div className="admin-state">
          No certificates issued yet — they appear here once a student
          completes every module in a course.
        </div>
      )}

      {!loading && !error && certs.length > 0 && (
        <div className="ledger">
          <div
            className="ledger__row is-header"
            style={{ gridTemplateColumns: "1fr 1fr 1.6fr 120px" }}
          >
            <span>Student</span>
            <span>Course</span>
            <span>Message</span>
            <span>Issued</span>
          </div>
          {certs.map((c) => (
            <div
              key={c.id}
              className="ledger__row status-verified"
              style={{ gridTemplateColumns: "1fr 1fr 1.6fr 120px" }}
            >
              <span className="ledger__cell--main">{c.userName}</span>
              <span>{c.courseTitle}</span>
              <span style={{ color: "var(--text-muted)" }}>{c.message}</span>
              <span className="ledger__cell--mono">
                {formatDate(c.issuedAt)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
