// src/pages/StaffDashboard.js - Updated to use real course data

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import CourseList from '../components/CourseList';
import axios from 'axios';

function StaffDashboard() {
  const { user } = useAuth();
  const [showCourseList, setShowCourseList] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [dashboardStats, setDashboardStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    recentActivities: 0
  });
  const [loading, setLoading] = useState(true);

  // Load dashboard statistics
  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    try {
      // Fetch courses to calculate stats
      const response = await axios.get('http://localhost:5000/api/courses');
      const courses = response.data.courses || [];
      
      setDashboardStats({
        totalCourses: courses.length,
        totalStudents: courses.reduce((total, course) => total + (course.students || 0), 0),
        recentActivities: 3 // Hardcoded for now
      });
      
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
      // Use fallback data
      setDashboardStats({
        totalCourses: 3,
        totalStudents: 65,
        recentActivities: 3
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle when user clicks on a course
  const handleCourseSelect = (course) => {
    setSelectedCourse(course);
    console.log('Selected course:', course);
    // Here you could navigate to a detailed course page
    alert(`Viewing details for ${course.course_code} - ${course.course_name}`);
  };

  // Handle when user wants to create an activity
  const handleCreateActivity = (course) => {
    console.log('Creating activity for course:', course);
    // Here you would show the activity creation form
    alert(`Creating activity for ${course.course_code} - This feature will be added next!`);
  };

  const cardStyle = {
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '20px',
    margin: '10px 0',
    backgroundColor: 'white',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  };

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
    marginTop: '20px'
  };

  const buttonStyle = {
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '16px',
    margin: '5px'
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', marginTop: '50px' }}>
        <h2>Loading your dashboard...</h2>
      </div>
    );
  }

  // If user wants to see course list
  if (showCourseList) {
    return (
      <div style={{ padding: '20px' }}>
        <div style={{ marginBottom: '20px' }}>
          <button 
            onClick={() => setShowCourseList(false)}
            style={{
              ...buttonStyle,
              backgroundColor: '#6c757d'
            }}
          >
            ← Back to Dashboard
          </button>
        </div>
        <CourseList 
          onCourseSelect={handleCourseSelect}
          onCreateActivity={handleCreateActivity}
        />
      </div>
    );
  }

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ marginBottom: '30px' }}>
        <h2>Staff Dashboard</h2>
        <p>Welcome back, {user.username}! Here's an overview of your courses and activities.</p>
      </div>

      {/* Quick Stats */}
      <div style={gridStyle}>
        <div style={cardStyle}>
          <h3 style={{ color: '#007bff', marginTop: 0 }}>📚 My Courses</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '10px 0' }}>
            {dashboardStats.totalCourses}
          </p>
          <p>Active courses this semester</p>
          <button 
            onClick={() => setShowCourseList(true)}
            style={{
              ...buttonStyle,
              fontSize: '14px',
              padding: '8px 16px',
              marginTop: '10px'
            }}
          >
            View All Courses
          </button>
        </div>

        <div style={cardStyle}>
          <h3 style={{ color: '#28a745', marginTop: 0 }}>🎯 Recent Activities</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '10px 0' }}>
            {dashboardStats.recentActivities}
          </p>
          <p>Activities in the last week</p>
        </div>

        <div style={cardStyle}>
          <h3 style={{ color: '#ffc107', marginTop: 0 }}>👥 Total Students</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '10px 0' }}>
            {dashboardStats.totalStudents}
          </p>
          <p>Students across all courses</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ marginTop: '40px', textAlign: 'center' }}>
        <h3>Quick Actions</h3>
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button 
            onClick={() => setShowCourseList(true)}
            style={buttonStyle}
          >
            📚 Manage Courses
          </button>
          <button 
            onClick={() => alert('Create activity feature coming soon!')}
            style={{
              ...buttonStyle,
              backgroundColor: '#28a745'
            }}
          >
            🎯 Create New Activity
          </button>
          <button 
            onClick={() => alert('Reports feature coming soon!')}
            style={{
              ...buttonStyle,
              backgroundColor: '#17a2b8'
            }}
          >
            📊 View Reports
          </button>
        </div>
      </div>

      {/* Recent Activities Preview */}
      <div style={{ marginTop: '40px' }}>
        <h3>Recent Activities</h3>
        <div style={{ backgroundColor: 'white', border: '1px solid #ddd', borderRadius: '8px' }}>
          {/* Placeholder for recent activities */}
          {[
            { id: 1, course: 'CS101', name: 'Lecture 1 Attendance', date: '2024-08-15', students: 23 },
            { id: 2, course: 'CS201', name: 'Quiz 1', date: '2024-08-14', students: 16 },
            { id: 3, course: 'CS301', name: 'Project Discussion', date: '2024-08-13', students: 20 }
          ].map((activity, index) => (
            <div key={activity.id} style={{
              padding: '15px 20px',
              borderBottom: index < 2 ? '1px solid #eee' : 'none',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <h4 style={{ margin: '0 0 5px 0' }}>{activity.name}</h4>
                <p style={{ margin: 0, color: '#666' }}>
                  {activity.course} • {activity.date} • {activity.students} students participated
                </p>
              </div>
              <button style={{
                backgroundColor: '#6c757d',
                color: 'white',
                border: 'none',
                padding: '6px 12px',
                borderRadius: '4px',
                cursor: 'pointer'
              }}>
                View Details
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default StaffDashboard;