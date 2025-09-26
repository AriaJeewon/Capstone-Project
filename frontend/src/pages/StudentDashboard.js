// src/pages/StudentDashboard.js (NEW VERSION)
// StudentDashboard: Student landing page that lists enrolled courses and shows
// per-course attendance previews along with a simple attendance calendar.
// 
// Data flow overview
// - Auth: reads the logged-in user from context (expects a student user)
// - Courses: GET /api/courses (placeholder endpoint; replaced by student-specific later)
// - Attendance summary: GET /api/reports/student-overall-attendance?student_number=...
// - Calendar: rendered via AttendanceCalendar for the first course as an example
// 
// UX behavior
// - Shows loading state while fetching
// - Graceful error handling with retry and development fallbacks
// - Responsive grid for courses and conditional empty state messaging
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import CourseCard from '../components/CourseCard';
import AttendanceCalendar from '../components/AttendanceCalendar';
import './StudentDashboard.css';

/**
 * StudentDashboard
 * Renders the student's dashboard including their enrolled courses and
 * an attendance overview. Selecting a course navigates to course details.
 */
function StudentDashboard({ onNavigate }) {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attendanceData, setAttendanceData] = useState(null);

  useEffect(() => {
    // On mount or when user changes, load courses and (if possible) attendance
    fetchCourses();
    if (user?.student_number) {
      fetchAttendanceData();
    }
  }, [user]);

  // Fetch the student's courses
  // Note: This currently calls a generic courses endpoint and uses
  // fallback data for development. Replace with a student-specific
  // endpoint when available.
  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // In a real app, this would be a different endpoint for student courses
      const response = await axios.get('http://localhost:5000/api/courses');
      setCourses(response.data.courses || []);
      
    } catch (err) {
      console.error('Error fetching courses:', err);
      setError('Failed to load courses');
      
      // Fallback data for development
      setCourses([
        { 
          course_code: 'CS101', 
          course_name: 'Introduction to Computer Science',
          lecturer_name: 'Dr. Smith'
        },
        { 
          course_code: 'CS201', 
          course_name: 'Data Structures',
          lecturer_name: 'Prof. Jones'
        },
        { 
          course_code: 'MATH201', 
          course_name: 'Statistics',
          lecturer_name: 'Dr. Brown'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch the student's overall attendance percentages and per-course breakdown
  const fetchAttendanceData = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/reports/student-overall-attendance?student_number=${user.student_number}`);
      setAttendanceData(response.data);
    } catch (err) {
      console.error('Error fetching attendance data:', err);
      // Set fallback data
      setAttendanceData({
        overall_attendance_percentage: 0,
        courses_attendance: []
      });
    }
  };

  // Navigate to the course details screen
  const handleCourseSelect = (course) => {
    console.log('Viewing details for course:', course.course_code);
    // Navigate to course details page
    onNavigate('course-details', { course });
  };

  if (loading) {
    return (
      <div className="student-dashboard-loading">
        <h2>Loading your courses...</h2>
      </div>
    );
  }

  return (
    <div className="student-dashboard">
      {/* Welcome Banner */}
      <div className="student-welcome-banner">
      </div>

      {/* Main Content Area */}
      <div className="student-main-content">
        {/* Dashboard Header */}
        <div className="student-dashboard-header">
          <h2>View Your Enrolled Courses</h2>
          <p>{courses.length} course{courses.length !== 1 ? 's' : ''} found</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="student-error-message">
            <strong>⚠️ Error:</strong> {error}
            <button onClick={fetchCourses}>Try Again</button>
          </div>
        )}

        {/* Courses Grid */}
        {courses.length > 0 ? (
          <div className="student-courses-grid">
            {courses.map(course => {
              // Find attendance data for this course
              const courseAttendance = attendanceData?.courses_attendance?.find(
                ca => ca.course_code === course.course_code
              );
              
              return (
                <CourseCard
                  key={course.course_code}
                  course={{
                    ...course,
                    attendance: courseAttendance ? `${courseAttendance.attendance_percentage}%` : '0%'
                  }}
                  userType={user.user_type}
                  onViewDetails={handleCourseSelect}
                />
              );
            })}
          </div>
        ) : (
          !loading && !error && (
            <div className="student-no-courses">
              <h3>No courses found</h3>
              <p>You're not enrolled in any courses yet.</p>
            </div>
          )
        )}

        {/* Attendance Calendar */}
        {/* Shows a single calendar instance seeded with the first course.
            This can be extended to per-course calendars if needed. */}
        {courses.length > 0 && (
          <div className="attendance-calendar-section">
            <h3 style={{ color: '#495057' }}>📅 Attendance Calendar</h3>
            <p>Track your daily attendance for {courses[0]?.course_code || 'your courses'}</p>
            <AttendanceCalendar 
              studentNumber={user.student_number} 
              courseCode={courses[0]?.course_code || 'CS101'} 
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentDashboard;