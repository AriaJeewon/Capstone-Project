// src/pages/StaffDashboard.js (NEW VERSION)
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import CourseCard from '../components/CourseCard';
import './StaffDashboard.css';

function StaffDashboard({ onNavigate }) {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCourses();
  }, []);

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

  const handleCourseSelect = (course) => {
    console.log('Viewing details for course:', course.course_code);
    // Navigate to course details page
    onNavigate('course-details', { course });
  };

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
            {courses.map(course => (
              <CourseCard
                key={course.course_code}
                course={course}
                userType={user.user_type}
                onViewDetails={handleCourseSelect}
                onCreateActivity={handleCreateActivity}
              />
            ))}
          </div>
        ) : (
          !loading && !error && (
            <div className="staff-no-courses">
              <h3>No courses found</h3>
              <p>You haven't created any courses yet.</p>
            </div>
          )
        )}

        {/* Quick Stats Section */}
        <div className="staff-quick-stats">
          <h3>Quick Overview</h3>
          <div className="staff-stats-grid">
            <div className="staff-stat-card">
              <h4>My Courses</h4>
              <p className="staff-stat-number">{courses.length}</p>
              <p>Active courses this semester</p>
            </div>

            <div className="staff-stat-card">
              <h4>Total Students</h4>
              <p className="staff-stat-number">
                {courses.reduce((total, course) => total + (course.students || 0), 0)}
              </p>
              <p>Students across all courses</p>
            </div>

            <div className="staff-stat-card">
              <h4>Recent Activities</h4>
              <p className="staff-stat-number">3</p>
              <p>Activities in the last week</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StaffDashboard;