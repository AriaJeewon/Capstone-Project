// src/components/CourseCard.js
// This component displays a single course in a nice card format

import React from 'react';

function CourseCard({ course, userType, onViewDetails, onCreateActivity }) {
  const cardStyle = {
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '20px',
    margin: '10px',
    backgroundColor: 'white',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer'
  };

  const cardHoverStyle = {
    transform: 'translateY(-2px)',
    boxShadow: '0 4px 8px rgba(0,0,0,0.15)'
  };

  const buttonStyle = {
    padding: '8px 16px',
    margin: '5px',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 'bold'
  };

  const primaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#007bff',
    color: 'white'
  };

  const secondaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#28a745',
    color: 'white'
  };

  const handleMouseEnter = (e) => {
    Object.assign(e.target.style, cardHoverStyle);
  };

  const handleMouseLeave = (e) => {
    e.target.style.transform = 'translateY(0)';
    e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
  };

  return (
    <div 
      style={cardStyle}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Course Header */}
      <div style={{ borderBottom: '1px solid #eee', paddingBottom: '15px', marginBottom: '15px' }}>
        <h3 style={{ margin: '0 0 5px 0', color: '#007bff' }}>
          {course.course_code}
        </h3>
        <h4 style={{ margin: '0 0 10px 0', color: '#333' }}>
          {course.course_name}
        </h4>
        
        {/* Show lecturer info for students, student count for staff */}
        {userType === 'student' && course.lecturer_name && (
          <p style={{ margin: '0', color: '#666', fontSize: '14px' }}>
            👨‍🏫 Lecturer: {course.lecturer_name}
          </p>
        )}
        
        {userType === 'lecturer' && (
          <p style={{ margin: '0', color: '#666', fontSize: '14px' }}>
            👥 {course.students || course.total_students || 0} students enrolled
          </p>
        )}
      </div>

      {/* Course Stats */}
      <div style={{ marginBottom: '15px' }}>
        {userType === 'student' && course.attendance && (
          <div style={{ 
            backgroundColor: '#e8f5e8', 
            color: '#2d5a2d', 
            padding: '6px 12px', 
            borderRadius: '15px',
            display: 'inline-block',
            fontSize: '12px',
            fontWeight: 'bold'
          }}>
            📊 {course.attendance} attendance
          </div>
        )}

        {userType === 'lecturer' && course.recent_activities && (
          <p style={{ margin: '5px 0', color: '#666', fontSize: '14px' }}>
            🎯 {course.recent_activities} recent activities
          </p>
        )}
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button 
          style={primaryButtonStyle}
          onClick={() => onViewDetails && onViewDetails(course)}
          onMouseOver={(e) => e.target.style.backgroundColor = '#0056b3'}
          onMouseOut={(e) => e.target.style.backgroundColor = '#007bff'}
        >
          View Details
        </button>

        {/* Staff-only button */}
        {userType === 'lecturer' && (
          <button 
            style={secondaryButtonStyle}
            onClick={() => onCreateActivity && onCreateActivity(course)}
            onMouseOver={(e) => e.target.style.backgroundColor = '#218838'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#28a745'}
          >
            Create Activity
          </button>
        )}

        {/* Student-only button */}
        {userType === 'student' && (
          <button 
            style={secondaryButtonStyle}
            onClick={() => onViewDetails && onViewDetails(course)}
            onMouseOver={(e) => e.target.style.backgroundColor = '#218838'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#28a745'}
          >
            Join Activity
          </button>
        )}
      </div>
    </div>
  );
}

export default CourseCard;