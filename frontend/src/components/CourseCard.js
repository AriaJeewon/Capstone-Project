// Component for displaying individual course information in a card format
// src/components/CourseCard.js
import React from 'react';

// Reusable card component for displaying course information
function CourseCard({ course, userType, onViewDetails, onCreateActivity }) {
  // Base styling for the course card
  const cardStyle = {
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '20px',
    backgroundColor: 'rgb(116, 204, 0)',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
    height: '100%'
  };
  
  // Hover effects for interactive feedback
  const cardHoverStyle = {
    transform: 'translateY(-2px)',
    boxShadow: '0 4px 8px rgba(0,0,0,0.15)'
  };

  // Base button styling
  const buttonStyle = {
    padding: '8px 16px',
    margin: '5px',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 'bold'
  };

  // Primary button styling for main actions
  const primaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#007bff',
    color: 'white'
  };

  // Secondary button styling for additional actions
  const secondaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#28a745',
    color: 'white'
  };

  // Mouse enter handler for hover effects
  const handleMouseEnter = (e) => {
    Object.assign(e.target.style, cardHoverStyle);
  };

  // Mouse leave handler to reset hover effects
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
      {/* Course Header section with code, name, and lecturer info */}
      <div style={{ borderBottom: '1px solid #eee', paddingBottom: '15px', marginBottom: '15px' }}>
        <h3 style={{ margin: '0 0 5px 0', color: 'rgb(255, 255, 255)' }}>
          {course.course_code}
        </h3>
        <h4 style={{ margin: '0 0 10px 0', color: 'rgb(255, 255, 255)' }}>
          {course.course_name}
        </h4>
        
        {/* Show lecturer information for students, student count for staff */}
        {userType === 'student' && course.lecturer_name && (
          <p style={{ margin: '0', color: 'rgb(255, 255, 255)', fontSize: '14px' }}>
            👨‍🏫 Lecturer: {course.lecturer_name}
          </p>
        )}
      </div>

      {/* Course statistics and additional information */}
      <div style={{ marginBottom: '15px' }}>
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