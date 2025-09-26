// Main component for displaying a list of courses with filtering and selection capabilities
// src/components/CourseList.js
// This component fetches courses from the backend and displays them

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import CourseCard from './CourseCard';

// Component that displays a grid of courses for the current user
function CourseList({ onCourseSelect, onCreateActivity }) {
  // Get current user from authentication context
  const { user } = useAuth();
  // State for storing the list of courses
  const [courses, setCourses] = useState([]);
  // State to track loading status during data fetching
  const [loading, setLoading] = useState(true);
  // State to store any error messages from API calls
  const [error, setError] = useState(null);

  // Fetch courses when component mounts
  useEffect(() => {
    fetchCourses();
  }, []); // Empty dependency array means this runs once when component mounts

  // Fetches courses from the backend API
  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching courses from backend...');
      
      // Make API call to your backend
      const response = await axios.get('http://localhost:5000/api/courses');
      
      console.log('Courses received:', response.data);
      
      // Update state with the courses
      setCourses(response.data.courses || []);
      
    } catch (err) {
      console.error('Error fetching courses:', err);
      
      // Set user-friendly error message
      if (err.response) {
        // Server responded with error status
        setError(`Server error: ${err.response.data.error || 'Unknown error'}`);
      } else if (err.request) {
        // Request was made but no response received
        setError('Cannot connect to server. Make sure your backend is running on port 5000.');
      } else {
        // Something else went wrong
        setError(`Error: ${err.message}`);
      }
      
      // For development, also show some hardcoded courses as fallback
      setCourses([
        { 
          course_code: 'CS101', 
          course_name: 'Introduction to Computer Science',
          lecturer_name: 'Dr. Smith',
          students: 25,
          attendance: '85%' 
        },
        { 
          course_code: 'CS201', 
          course_name: 'Data Structures',
          lecturer_name: 'Prof. Jones', 
          students: 18,
          attendance: '92%'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Handle when user clicks "View Details" on a course card
  const handleViewDetails = (course) => {
    console.log('Viewing details for course:', course.course_code);
    if (onCourseSelect) {
      onCourseSelect(course);
    }
  };

  // Handle when staff clicks "Create Activity" on a course card
  const handleCreateActivity = (course) => {
    console.log('Creating activity for course:', course.course_code);
    if (onCreateActivity) {
      onCreateActivity(course);
    }
  };

  // Container styling for the course list
  const containerStyle = {
    padding: '20px'
  };

  // Header styling with title and action buttons
  const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px'
  };

  // Grid layout for displaying course cards
  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
    marginTop: '20px'
  };

  // Error message styling
  const errorStyle = {
    backgroundColor: '#f8d7da',
    color: '#721c24',
    padding: '15px',
    borderRadius: '8px',
    border: '1px solid #f5c6cb',
    marginBottom: '20px'
  };

  // Retry button styling
  const retryButtonStyle = {
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '4px',
    cursor: 'pointer',
    marginTop: '10px'
  };

  // Show loading spinner while fetching data
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <h3>Loading courses...</h3>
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

  return (
    <div style={containerStyle}>
      {/* Header section with title and refresh button */}
      <div style={headerStyle}>
        <div>
          <h2>
            {user?.user_type === 'lecturer' ? 'My Courses' : 'My Enrolled Courses'}
          </h2>
          <p style={{ color: '#666', margin: '5px 0' }}>
            {courses.length} course{courses.length !== 1 ? 's' : ''} found
          </p>
        </div>
        
        {/* Refresh button to reload course data */}
        <button 
          onClick={fetchCourses}
          style={retryButtonStyle}
          onMouseOver={(e) => e.target.style.backgroundColor = '#0056b3'}
          onMouseOut={(e) => e.target.style.backgroundColor = '#007bff'}
        >
          🔄 Refresh
        </button>
      </div>

      {/* Error message display */}
      {error && (
        <div style={errorStyle}>
          <strong>⚠️ Error:</strong> {error}
          <br />
          <button 
            onClick={fetchCourses}
            style={retryButtonStyle}
          >
            Try Again
          </button>
        </div>
      )}

      {/* Courses grid or empty state message */}
      {courses.length > 0 ? (
        <div style={gridStyle}>
          {courses.map(course => (
            <CourseCard
              key={course.course_code}
              course={course}
              userType={user?.user_type}
              onViewDetails={handleViewDetails}
              onCreateActivity={handleCreateActivity}
            />
          ))}
        </div>
      ) : (
        !loading && !error && (
          <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
            <h3>No courses found</h3>
            <p>
              {user?.user_type === 'lecturer' 
                ? "You haven't created any courses yet." 
                : "You're not enrolled in any courses yet."
              }
            </p>
          </div>
        )
      )}
    </div>
  );
}

export default CourseList;