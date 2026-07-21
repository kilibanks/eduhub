import React, { useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import LoginForm from "./components/loginForm.jsx";
import RegisterForm from "./components/registerForm.jsx";
import CourseList from "./components/courseList.jsx";
import AdminPanel from "./components/AdminPanel.jsx";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

function App() {
  const [courses, setCourses] = useState([]);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("authUser");
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(
    () => localStorage.getItem("authToken") || "",
  );

  useEffect(() => {
    fetch(`${API_BASE}/api/courses`)
      .then((res) => {
        if (!res.ok) throw new Error(`Server responded ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setCourses(Array.isArray(data) ? data : data.courses || []);
      })
      .catch((err) => console.error("Failed to load courses:", err));
  }, []);

  const handleLogin = ({ user, token }) => {
    setUser(user);
    setToken(token);
    localStorage.setItem("authUser", JSON.stringify(user));
    localStorage.setItem("authToken", token);
  };

  const handleLogout = () => {
    setUser(null);
    setToken("");
    localStorage.removeItem("authUser");
    localStorage.removeItem("authToken");
  };

  const handleCourseCreated = (course) => {
    setCourses((prev) => [course, ...prev]);
  };

  return (
    <div>
      <Header />
      <main>
        {user ? (
          <section className="user-status">
            <p>
              Signed in as {user.name} ({user.role})
            </p>
            <button className="logout-button" onClick={handleLogout}>
              Logout
            </button>
          </section>
        ) : (
          <>
            <LoginForm apiBase={API_BASE} onLogin={handleLogin} />
            <RegisterForm apiBase={API_BASE} />
          </>
        )}

        {user?.role === "admin" && token ? (
          <AdminPanel
            apiBase={API_BASE}
            token={token}
            onCourseCreated={handleCourseCreated}
          />
        ) : null}

        <CourseList courses={courses} />
      </main>
    </div>
  );
}

export default App;
