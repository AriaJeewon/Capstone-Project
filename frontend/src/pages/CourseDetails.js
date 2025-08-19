// src/pages/CourseDetails.js
// This page shows detailed information about a specific course

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function CourseDetails({ courseCode, onBack }) {
  const { user } = useAuth();
  const [courseData, setCourseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch course details when component loads
  useEffect(() => {
    if (courseCode) {
      fetchCourseDetails();
    }
  }, [courseCode]);

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching details for course:', courseCode);
      
      // Make API call to get detailed course information
      const response = await axios.get(`http://localhost:5000/api/courses/${courseCode}`);
      
      console.log('Course details received:', response.data);
      setCourseData(response.data);
      
    } catch (err) {
      console.error('Error fetching course details:', err);
      
      if (err.response?.status === 404) {
        setError('Course not found');
      } else if (err.response) {
        setError(`Server error: ${err.response.data.error || 'Unknown error'}`);
      } else if (err.request) {
        setError('Cannot connect to server. Make sure your backend is running.');
      } else {
        setError(`Error: ${err.message}`);
      }
      
      // Fallback data for development
      setCourseData({
        course_code: courseCode,
        course_name: 'Sample Course',
        lecturer_name: 'Dr. Sample',
        students: [],
        recent_activities: [],
        total_students: 0
      });
    } finally {
      setLoading(false);
    }
  };

  // Styles
  const containerStyle = {
    padding: '20px',
    maxWidth: '1200px',
    margin: '0 auto'
  };

  const headerStyle = {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    border: '1px solid #ddd',
    marginBottom: '20px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  };

  const tabsStyle = {
    display: 'flex',
    backgroundColor: 'white',
    borderRadius: '8px 8px 0 0',
    border: '1px solid #ddd',
    borderBottom: 'none'
  };

  const tabStyle = {
    padding: '12px 24px',
    cursor: 'pointer',
    borderRight: '1px solid #ddd',
    backgroundColor: '#f8f9fa',
    color: '#666'
  };

  const activeTabStyle = {
    ...tabStyle,
    backgroundColor: 'white',
    color: '#007bff',
    fontWeight: 'bold'
  };

  const contentStyle = {
    backgroundColor: 'white',
    padding: '20px',
    border: '1px solid #ddd',
    borderRadius: '0 0 8px 8px',
    minHeight: '400px'
  };

  const buttonStyle = {
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    margin: '5px'
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <h3>Loading course details...</h3>
        <div style={{ 
          border: '4px solid #f3f3f3',
          borderTop: '4px solid #007bff',
          borderRadius: '50%',
          width: '40px',
          height: '40px',
          animation: 'spin 1s linear infinite',
          margin: '20px auto'
        }}></div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={containerStyle}>
        <div style={{
          backgroundColor: '#f8d7da',
          color: '#721c24',
          padding: '20px',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <h3>⚠️ Error Loading Course</h3>
          <p>{error}</p>
          <button 
            onClick={onBack}
            style={buttonStyle}
          >
            ← Back to Dashboard
          </button>
          <button 
            onClick={fetchCourseDetails}
            style={{
              ...buttonStyle,
              backgroundColor: '#28a745',
              marginLeft: '10px'
            }}
          >
            🔄 Try Again
          </button>
        </div>
      </div>
    );
  }

  // Render the overview tab content
  const renderOverviewTab = () => (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div style={{
          padding: '20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <h4 style={{ color: '#007bff', margin: '0 0 10px 0' }}>👥 Enrolled Students</h4>
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
            {courseData.total_students}
          </p>
        </div>
        
        <div style={{
          padding: '20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <h4 style={{ color: '#28a745', margin: '0 0 10px 0' }}>🎯 Activities Created</h4>
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
            {courseData.recent_activities?.length || 0}
          </p>
        </div>
        
        <div style={{
          padding: '20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <h4 style={{ color: '#ffc107', margin: '0 0 10px 0' }}>📊 Avg Attendance</h4>
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
            85%
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
        <button 
          onClick={() => handleCreateActivity(courseData)}
          style={{
            ...buttonStyle,
            backgroundColor: '#28a745'
          }}
        >
          ➕ Create New Activity
        </button>
        <button 
          onClick={() => setActiveTab('students')}
          style={buttonStyle}
        >
          👥 View Students
        </button>
        <button 
          onClick={() => setActiveTab('activities')}
          style={buttonStyle}
        >
          🎯 View Activities
        </button>
      </div>
    </div>
  );

  // Render the students tab content
  const renderStudentsTab = () => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h4>Enrolled Students ({courseData.total_students})</h4>
        <button 
          onClick={() => alert('Export feature coming soon!')}
          style={{
            ...buttonStyle,
            fontSize: '14px',
            padding: '8px 16px'
          }}
        >
          📥 Export List
        </button>
      </div>

      {courseData.students && courseData.students.length > 0 ? (
        <div style={{ backgroundColor: '#f8f9fa', borderRadius: '8px', overflow: 'hidden' }}>
          {/* Table Header */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr 100px',
            padding: '15px 20px',
            backgroundColor: '#e9ecef',
            fontWeight: 'bold',
            borderBottom: '1px solid #ddd'
          }}>
            <span>Student Name</span>
            <span>Student Number</span>
            <span>Year of Study</span>
            <span>Actions</span>
          </div>

          {/* Student Rows */}
          {courseData.students.map((student, index) => (
            <div key={student.student_number} style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr 100px',
              padding: '15px 20px',
              borderBottom: index < courseData.students.length - 1 ? '1px solid #ddd' : 'none',
              alignItems: 'center'
            }}>
              <span>{student.student_name}</span>
              <span>{student.student_number}</span>
              <span>Year {student.year_of_degree || 'N/A'}</span>
              <button style={{
                ...buttonStyle,
                fontSize: '12px',
                padding: '4px 8px',
                backgroundColor: '#6c757d'
              }}>
                View
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
          <h4>No students enrolled yet</h4>
          <p>Students will appear here once they're enrolled in this course.</p>
        </div>
      )}
    </div>
  );

  // Render the activities tab content
  const renderActivitiesTab = () => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h4>Course Activities</h4>
        <button 
          onClick={() => handleCreateActivity(courseData)}
          style={{
            ...buttonStyle,
            backgroundColor: '#28a745'
          }}
        >
          ➕ Create New Activity
        </button>
      </div>

      {courseData.recent_activities && courseData.recent_activities.length > 0 ? (
        <div style={{ display: 'grid', gap: '15px' }}>
          {courseData.recent_activities.map(activity => (
            <div key={activity.activity_id} style={{
              padding: '20px',
              backgroundColor: '#f8f9fa',
              borderRadius: '8px',
              border: '1px solid #ddd'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h5 style={{ margin: '0 0 5px 0', color: '#007bff' }}>
                    {activity.activity_name || `${activity.activity_type} Activity`}
                  </h5>
                  <p style={{ margin: '0 0 10px 0', color: '#666' }}>
                    📅 {activity.date_of_activity} • 
                    🎯 {activity.activity_type === 'quiz' ? 'Quiz' : 'Game'} • 
                    {activity.activity_completed ? '✅ Completed' : '⏳ Active'}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button style={{
                    ...buttonStyle,
                    fontSize: '12px',
                    padding: '6px 12px'
                  }}>
                    📊 View Results
                  </button>
                  <button style={{
                    ...buttonStyle,
                    fontSize: '12px',
                    padding: '6px 12px',
                    backgroundColor: '#6c757d'
                  }}>
                    ⚙️ Settings
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
          <h4>No activities created yet</h4>
          <p>Create your first activity to start tracking attendance!</p>
          <button 
            onClick={() => handleCreateActivity(courseData)}
            style={{
              ...buttonStyle,
              backgroundColor: '#28a745'
            }}
          >
            ➕ Create First Activity
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div style={containerStyle}>
      {/* Back Button */}
      <button 
        onClick={onBack}
        style={{
          ...buttonStyle,
          backgroundColor: '#6c757d',
          marginBottom: '20px'
        }}
      >
        ← Back
      </button>

      {/* Course Header */}
      <div style={headerStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ margin: '0 0 5px 0', color: '#007bff' }}>
              {courseData.course_code}
            </h1>
            <h2 style={{ margin: '0 0 10px 0', color: '#333' }}>
              {courseData.course_name}
            </h2>
            <p style={{ margin: '0', color: '#666' }}>
              👨‍🏫 Lecturer: {courseData.lecturer_name} ({courseData.lecturer_email})
            </p>
          </div>
          
          {user?.user_type === 'lecturer' && (
            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                onClick={() => handleCreateActivity(courseData)}
                style={{
                  ...buttonStyle,
                  backgroundColor: '#28a745'
                }}
              >
                ➕ New Activity
              </button>
              <button 
                onClick={() => alert('Course settings coming soon!')}
                style={{
                  ...buttonStyle,
                  backgroundColor: '#ffc107',
                  color: '#212529'
                }}
              >
                ⚙️ Settings
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Tabs Navigation */}
      <div style={tabsStyle}>
        <div 
          style={activeTab === 'overview' ? activeTabStyle : tabStyle}
          onClick={() => setActiveTab('overview')}
        >
          📋 Overview
        </div>
        <div 
          style={activeTab === 'students' ? activeTabStyle : tabStyle}
          onClick={() => setActiveTab('students')}
        >
          👥 Students ({courseData.total_students})
        </div>
        <div 
          style={activeTab === 'activities' ? activeTabStyle : tabStyle}
          onClick={() => setActiveTab('activities')}
        >
          🎯 Activities ({courseData.recent_activities?.length || 0})
        </div>
        {user?.user_type === 'lecturer' && (
          <div 
            style={activeTab === 'reports' ? activeTabStyle : tabStyle}
            onClick={() => setActiveTab('reports')}
          >
            📊 Reports
          </div>
        )}
      </div>

      {/* Tab Content */}
      <div style={contentStyle}>
        {activeTab === 'overview' && renderOverviewTab()}
        {activeTab === 'students' && renderStudentsTab()}
        {activeTab === 'activities' && renderActivitiesTab()}
        {activeTab === 'reports' && (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <h4>📊 Course Reports</h4>
            <p>Detailed analytics and reports will be available here.</p>
            <p style={{ color: '#666' }}>Coming soon in Step 9!</p>
          </div>
        )}
      </div>
    </div>
  );

  // Helper function for creating activity (placeholder for now)
  function handleCreateActivity(course) {
    console.log('Creating activity for:', course.course_code);
    alert(`Create Activity for ${course.course_code}\n\nThis feature will be implemented in Step 8!\n\nFor now, you can:\n1. Choose activity type (Quiz/Game)\n2. Set activity name\n3. Generate password\n4. Set time limits`);
  }
}

export default CourseDetails;