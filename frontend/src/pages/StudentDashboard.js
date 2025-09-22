// src/pages/StudentDashboard.js (NEW VERSION)
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import CourseCard from '../components/CourseCard';
import AttendanceCalendar from '../components/AttendanceCalendar';
import './StudentDashboard.css';

function StudentDashboard({ onNavigate }) {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attendanceData, setAttendanceData] = useState(null);

  useEffect(() => {
    fetchCourses();
    if (user?.student_number) {
      fetchAttendanceData();
    }
  }, [user]);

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
        <div className="student-welcome-content">
          <h2>Welcome back, {user.username}!</h2>
          <p>Here's an overview of your enrolled courses.</p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="student-main-content">
        {/* Dashboard Header */}
        <div className="student-dashboard-header">
          <h2>My Enrolled Courses</h2>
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

        {/* Student Progress Statistics */}
        <div className="student-stats">
          <h3>My Progress</h3>
          <div className="stats-grid">
            <div className="stat-card">
              <h4>📊 Overall Attendance</h4>
              <p className="stat-number">
                {attendanceData ? `${attendanceData.overall_attendance_percentage}%` : '0%'}
              </p>
              <p>Average across all courses</p>
            </div>

            <div className="stat-card">
              <h4>🎖️ Badges Earned</h4>
              <p className="stat-number">3</p>
              <p>achievements unlocked</p>
            </div>
          </div>
        </div>

        {/* Attendance Calendar */}
        {courses.length > 0 && (
          <div className="attendance-calendar-section">
            <h3>📅 My Attendance Calendar</h3>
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