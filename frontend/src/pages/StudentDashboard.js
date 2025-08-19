// Create this file: src/pages/StudentDashboard.js

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

function StudentDashboard() {
  const { user } = useAuth();
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [myStats, setMyStats] = useState({});
  const [loading, setLoading] = useState(true);

  // For now, we'll use hardcoded data
  useEffect(() => {
    // Simulate loading data
    setTimeout(() => {
      // Hardcoded enrolled courses
      setEnrolledCourses([
        { course_code: 'CS101', course_name: 'Introduction to Computer Science', attendance: '85%' },
        { course_code: 'CS201', course_name: 'Data Structures', attendance: '92%' },
        { course_code: 'MATH201', course_name: 'Statistics', attendance: '78%' }
      ]);

      // Hardcoded recent activities
      setRecentActivities([
        { id: 1, course: 'CS101', name: 'Lecture 5 Attendance', date: '2024-08-15', completed: true },
        { id: 2, course: 'CS201', name: 'Quiz 2', date: '2024-08-14', completed: true },
        { id: 3, course: 'CS101', name: 'Lab Session', date: '2024-08-13', completed: false },
        { id: 4, course: 'MATH201', name: 'Problem Set Discussion', date: '2024-08-12', completed: true }
      ]);

      // Hardcoded student stats
      setMyStats({
        totalActivities: 15,
        completedActivities: 12,
        averageAttendance: '85%',
        rank: 3,
        totalStudents: 25,
        badges: ['Perfect Week', 'Early Bird', 'Quiz Master']
      });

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
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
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
        <h2>Student Dashboard</h2>
        <p>Welcome back, {user.username}! Here's your academic progress.</p>
      </div>

      {/* Student Stats */}
      <div style={gridStyle}>
        <div style={cardStyle}>
          <h3 style={{ color: '#007bff', marginTop: 0 }}>📊 Overall Attendance</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', margin: '10px 0', color: '#28a745' }}>
            {myStats.averageAttendance}
          </p>
          <p>{myStats.completedActivities} of {myStats.totalActivities} activities completed</p>
        </div>

        <div style={cardStyle}>
          <h3 style={{ color: '#ffc107', marginTop: 0 }}>🏆 Class Rank</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', margin: '10px 0', color: '#fd7e14' }}>
            #{myStats.rank}
          </p>
          <p>out of {myStats.totalStudents} students</p>
        </div>

        <div style={cardStyle}>
          <h3 style={{ color: '#6f42c1', marginTop: 0 }}>🎖️ Badges Earned</h3>
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '10px 0' }}>
            {myStats.badges.length}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
            {myStats.badges.map(badge => (
              <span key={badge} style={{
                backgroundColor: '#e7f3ff',
                color: '#0066cc',
                padding: '4px 8px',
                borderRadius: '12px',
                fontSize: '12px'
              }}>
                {badge}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Enrolled Courses */}
      <div style={{ marginTop: '40px' }}>
        <h3>My Courses</h3>
        <div style={gridStyle}>
          {enrolledCourses.map(course => (
            <div key={course.course_code} style={cardStyle}>
              <h4 style={{ marginTop: 0, color: '#007bff' }}>{course.course_code}</h4>
              <p style={{ margin: '5px 0' }}>{course.course_name}</p>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginTop: '15px' 
              }}>
                <span style={{ 
                  backgroundColor: '#e8f5e8', 
                  color: '#2d5a2d', 
                  padding: '4px 8px', 
                  borderRadius: '4px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  {course.attendance} attendance
                </span>
                <button style={{
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  padding: '6px 12px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}>
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activities */}
      <div style={{ marginTop: '40px' }}>
        <h3>Recent Activities</h3>
        <div style={{ backgroundColor: 'white', border: '1px solid #ddd', borderRadius: '8px' }}>
          {recentActivities.map((activity, index) => (
            <div key={activity.id} style={{
              padding: '15px 20px',
              borderBottom: index < recentActivities.length - 1 ? '1px solid #eee' : 'none',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <h4 style={{ margin: '0 0 5px 0' }}>{activity.name}</h4>
                <p style={{ margin: 0, color: '#666' }}>
                  {activity.course} • {activity.date}
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{
                  backgroundColor: activity.completed ? '#d4edda' : '#f8d7da',
                  color: activity.completed ? '#155724' : '#721c24',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  {activity.completed ? 'Completed' : 'Missed'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ marginTop: '40px', textAlign: 'center' }}>
        <h3>Quick Actions</h3>
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button style={{
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '16px'
          }}>
            Join Activity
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
            View My Attendance
          </button>
          <button style={{
            backgroundColor: '#ffc107',
            color: '#212529',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '16px'
          }}>
            Check Leaderboard
          </button>
        </div>
      </div>
    </div>
  );
}

export default StudentDashboard;