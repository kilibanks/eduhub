import React from "react";

function CourseList({ courses }) {
  return (
    <section className="courses">
      <h2>Available Courses</h2>
      <div className="course-grid">
        {courses.length > 0 ? (
          courses.map((course) => (
            <div key={course._id || course.id} className="course-card">
              <h3>{course.title}</h3>
              <p>{course.description}</p>
            </div>
          ))
        ) : (
          <p>No courses available yet.</p>
        )}
      </div>
    </section>
  );
}

export default CourseList;
