import React, { useEffect, useState } from "react";
import Header from "./components/Header.jsx";
// Use actual filenames in your components folder (lowercase used in this project)
import LoginForm from "./components/loginForm.jsx";
import RegisterForm from "./components/registerForm.jsx";
import CourseList from "./components/courseList.jsx";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

function App() {
  const [courses, setCourses] = useState([]);

  // Fetch courses from backend
  useEffect(() => {
    fetch(`${API_BASE}/api/courses`)
      .then((res) => {
        if (!res.ok) throw new Error(`Server responded ${res.status}`);
        return res.json();
      })
      .then((data) => {
        // Accept either an array or { courses: [...] } response shapes
        setCourses(Array.isArray(data) ? data : data.courses || []);
      })
      .catch((err) => console.error("Failed to load courses:", err));
  }, []);

  return (
    <div>
      <Header />
      <main>
        <LoginForm />
        <RegisterForm />
        <CourseList courses={courses} />
      </main>
    </div>
  );
}

export default App;
