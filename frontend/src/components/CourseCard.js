// src/components/CourseCard.js (UPDATED)
import React from 'react';

function CourseCard({ course, userType, onViewDetails, onCreateActivity }) {
  const cardStyle = {
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '20px',
    backgroundColor: 'white',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
    height: '100%'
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
      onClick={() => onViewDetails && onViewDetails(course)}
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

        {userType === 'lecturer' && course.average_attendance && (
          <div style={{ 
            backgroundColor: '#e8f4fd', 
            color: '#1e3a8a', 
            padding: '6px 12px', 
            borderRadius: '15px',
            display: 'inline-block',
            fontSize: '12px',
            fontWeight: 'bold'
          }}>
            📊 {course.average_attendance} avg attendance
          </div>
        )}

        {userType === 'lecturer' && course.recent_activities && (
          <p style={{ margin: '5px 0', color: '#666', fontSize: '14px' }}>
            🎯 {course.recent_activities} recent activities
          </p>
        )}
      </div>
    </div>
  );
}

export default CourseCard;