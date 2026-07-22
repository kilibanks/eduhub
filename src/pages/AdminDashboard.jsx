// src/pages/AdminDashboard.jsx
import { useState } from "react";
import UsersTab from "../components/admin/UsersTab";
import CoursesTab from "../components/admin/CoursesTab";
import ModulesTab from "../components/admin/ModulesTab";
import CertificatesTab from "../components/admin/CertificatesTab";
import "../styles/admin.css";

const NAV_ITEMS = [
  { key: "users", label: "Members" },
  { key: "courses", label: "Courses" },
  { key: "modules", label: "Modules" },
  { key: "certificates", label: "Certificates" },
];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("users");
  const [selectedCourse, setSelectedCourse] = useState(null);

  const goToModules = (course) => {
    setSelectedCourse(course);
    setActiveTab("modules");
  };

  return (
    <div className="admin-root">
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">
          KILI EDU
          <span>ADMIN CONSOLE</span>
        </div>
        <nav className="admin-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              className={`admin-nav__item ${
                activeTab === item.key ? "is-active" : ""
              }`}
              onClick={() => setActiveTab(item.key)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="admin-main">
        {activeTab === "users" && <UsersTab />}
        {activeTab === "courses" && (
          <CoursesTab onSelectCourse={goToModules} />
        )}
        {activeTab === "modules" && (
          <ModulesTab
            selectedCourse={selectedCourse}
            onSelectCourse={setSelectedCourse}
          />
        )}
        {activeTab === "certificates" && <CertificatesTab />}
      </main>
    </div>
  );
}
