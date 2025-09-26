// src/pages/StaffDashboard.js (NEW VERSION)
// StaffDashboard: Lecturer landing page that lists owned courses and
// displays quick statistics (average attendance, student counts).
// 
// Data flow
// - Courses: GET /api/courses (placeholder; typically lecturer-specific)
// - Course statistics: GET /api/reports/course-statistics?course_code=...
// 
// UX behavior
// - Loads courses first, then fetches per-course stats
// - Graceful fallbacks for development when API is unavailable
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import CourseCard from '../components/CourseCard';
import './StaffDashboard.css';

/**
 * StaffDashboard
 * Shows the lecturer's courses with derived statistics, and routes to
 * the course details page when a course is selected.
 */
function StaffDashboard({ onNavigate }) {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [courseStats, setCourseStats] = useState({});

  useEffect(() => {
    // Load lecturer courses on initial render
    fetchCourses();
  }, []);

  useEffect(() => {
    // After courses are loaded, fetch statistics for each course
    if (courses.length > 0) {
      fetchCourseStatistics();
    }
  }, [courses]);

  // Fetch courses for the lecturer
  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      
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
          lecturer_name: 'Dr. Smith',
          students: 25
        },
        { 
          course_code: 'CS201', 
          course_name: 'Data Structures',
          lecturer_name: 'Prof. Jones', 
          students: 18
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Retrieve stats for each course and place in lookup map keyed by course_code
  const fetchCourseStatistics = async () => {
    const stats = {};
    for (const course of courses) {
      try {
        const response = await axios.get(`http://localhost:5000/api/reports/course-statistics?course_code=${course.course_code}`);
        stats[course.course_code] = response.data;
      } catch (err) {
        console.error(`Error fetching stats for ${course.course_code}:`, err);
        stats[course.course_code] = {
          average_attendance_percentage: 0,
          total_students: course.students || 0
        };
      }
    }
    setCourseStats(stats);
  };

  // Navigate to course details page
  const handleCourseSelect = (course) => {
    console.log('Viewing details for course:', course.course_code);
    // Navigate to course details page
    onNavigate('course-details', { course });
  };

  // Placeholder hook for future create activity flow shortcut
  const handleCreateActivity = (course) => {
    console.log('Creating activity for course:', course.course_code);
    alert(`Creating activity for ${course.course_code} - This feature will be added next!`);
  };

  if (loading) {
    return (
      <div className="staff-dashboard-loading">
        <h2>Loading your courses...</h2>
      </div>
    );
  }

  return (
    <div className="staff-dashboard">
      {/* Welcome Banner */}
      <div className="staff-welcome-banner">
        <div className="staff-welcome-content">
          <h2>Welcome back, {user.username}!</h2>
          <p>Here's an overview of your courses.</p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="staff-main-content">
        {/* Dashboard Header */}
        <div className="staff-dashboard-header">
          <h2>My Courses</h2>
          <p>{courses.length} course{courses.length !== 1 ? 's' : ''} found</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="staff-error-message">
            <strong>⚠️ Error:</strong> {error}
            <button onClick={fetchCourses}>Try Again</button>
          </div>
        )}

        {/* Courses Grid */}
        {courses.length > 0 ? (
          <div className="staff-courses-grid">
            {courses.map(course => {
              const stats = courseStats[course.course_code];
              return (
                <CourseCard
                  key={course.course_code}
                  course={{
                    ...course,
                    average_attendance: stats ? `${stats.average_attendance_percentage}%` : '0%'
                  }}
                  userType={user.user_type}
                  onViewDetails={handleCourseSelect}
                  onCreateActivity={handleCreateActivity}
                />
              );
            })}
          </div>
        ) : (
          !loading && !error && (
            <div className="staff-no-courses">
              <h3>No courses found</h3>
              <p>You haven't created any courses yet.</p>
            </div>
          )
        )}        
      </div>
    </div>
  );
}

export default StaffDashboard;