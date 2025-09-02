import React, { useEffect, useState } from "react";
import Header from "./components/Header";
import LoginForm from "./components/LoginForm";
import RegisterForm from "./components/RegisterForm";
import CourseList from "./components/CourseList";

function App() {
  const [courses, setCourses] = useState([]);

  // Fetch courses from backend
  useEffect(() => {
    fetch("http://localhost:5000/api/courses")
      .then((res) => res.json())
      .then((data) => setCourses(data))
      .catch((err) => console.error(err));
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
