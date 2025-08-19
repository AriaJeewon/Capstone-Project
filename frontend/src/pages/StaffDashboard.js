// Create this file: src/pages/StaffDashboard.js

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

function StaffDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // For now, we'll use hardcoded data since we haven't built course endpoints yet
  useEffect(() => {
    // Simulate loading data
    setTimeout(() => {
      // Hardcoded courses for now
      setCourses([
        { course_code: 'CS101', course_name: 'Introduction to Computer Science', students: 25 },
        { course_code: 'CS201', course_name: 'Data Structures', students: 18 },
        { course_code: 'CS301', course_name: 'Software Engineering', students: 22 }
      ]);

      // Hardcoded recent activities
      setActivities([
        { id: 1, course: 'CS101', name: 'Lecture 1 Attendance', date: '2024-08-15', students: 23 },
        { id: 2, course: 'CS201', name: 'Quiz 1', date: '2024-08-14', students: 16 },
        { id: 3, course: 'CS301', name: 'Project Discussion', date: '2024-08-13', students: 20 }
      ]);

      setLoading(false);
    }, 1000);
  }, []);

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
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '20px',
    marginTop: '20px'
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', marginTop: '50px' }}>
        <h2>Loading your dashboard...</h2>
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
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '10px 0' }}>{courses.length}</p>
          <p>Active courses this semester</p>
        </div>

        <div style={cardStyle}>
          <h3 style={{ color: '#28a745', marginTop: 0 }}>🎯 Recent Activities</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '10px 0' }}>{activities.length}</p>
          <p>Activities in the last week</p>
        </div>

        <div style={cardStyle}>
          <h3 style={{ color: '#ffc107', marginTop: 0 }}>👥 Total Students</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '10px 0' }}>
            {courses.reduce((total, course) => total + course.students, 0)}
          </p>
          <p>Students across all courses</p>
        </div>
      </div>

      {/* Courses Section */}
      <div style={{ marginTop: '40px' }}>
        <h3>Your Courses</h3>
        <div style={gridStyle}>
          {courses.map(course => (
            <div key={course.course_code} style={cardStyle}>
              <h4 style={{ marginTop: 0, color: '#007bff' }}>{course.course_code}</h4>
              <p style={{ margin: '5px 0' }}>{course.course_name}</p>
              <p style={{ margin: '5px 0', color: '#666' }}>
                {course.students} students enrolled
              </p>
              <div style={{ marginTop: '15px' }}>
                <button style={{
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  padding: '8px 12px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  marginRight: '10px'
                }}>
                  View Course
                </button>
                <button style={{
                  backgroundColor: '#28a745',
                  color: 'white',
                  border: 'none',
                  padding: '8px 12px',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}>
                  Create Activity
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activities Section */}
      <div style={{ marginTop: '40px' }}>
        <h3>Recent Activities</h3>
        <div style={{ backgroundColor: 'white', border: '1px solid #ddd', borderRadius: '8px' }}>
          {activities.map((activity, index) => (
            <div key={activity.id} style={{
              padding: '15px 20px',
              borderBottom: index < activities.length - 1 ? '1px solid #eee' : 'none',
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

      {/* Quick Actions */}
      <div style={{ marginTop: '40px', textAlign: 'center' }}>
        <h3>Quick Actions</h3>
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button style={{
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '16px'
          }}>
            Create New Activity
          </button>
          <button style={{
            backgroundColor: '#17a2b8',
            color: 'white',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '16px'
          }}>
            View All Reports
          </button>
          <button style={{
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '16px'
          }}>
            Manage Leaderboards
          </button>
        </div>
      </div>
    </div>
  );
}

export default StaffDashboard;