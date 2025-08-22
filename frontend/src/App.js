// src/App.js (updated)
import React, { useState } from 'react';
import './App.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginForm from './components/LoginForm';
import Header from './components/Header';
import StaffDashboard from './pages/StaffDashboard';
import StudentDashboard from './pages/StudentDashboard';
import CourseManagement from './pages/CourseManagement';
import CourseDetails from './pages/CourseDetails';

// Main app content that handles navigation
function AppContent() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [selectedCourse, setSelectedCourse] = useState(null);

  // Check if user is staff or student
  const isStaff = user?.user_type === 'lecturer';
  const isStudent = user?.user_type === 'student';

  // Handle navigation between different pages
  const handleNavigate = (page, data = {}) => {
    console.log('Navigating to:', page, 'User type:', user?.user_type);
    
    if (page === 'course-details') {
      setSelectedCourse(data.course);
      setCurrentPage('course-details');
    } else if (page === 'dashboard') {
      setSelectedCourse(null);
      setCurrentPage('dashboard');
    } else {
      setCurrentPage(page);
    }
  };

  // Render the appropriate page based on current navigation
  const renderCurrentPage = () => {
    // If not logged in, show login
    if (!user) {
      return <LoginForm />;
    }

    console.log('Rendering page:', currentPage, 'for user type:', user.user_type);

    switch (currentPage) {
      case 'dashboard':
        if (isStaff) {
          return <StaffDashboard onNavigate={handleNavigate} />;
        } else if (isStudent) {
          return <StudentDashboard onNavigate={handleNavigate} />;
        }
        break;
      
      case 'course-details':
        if (selectedCourse) {
          return (
            <CourseDetails 
              courseCode={selectedCourse.course_code}
              onBack={() => handleNavigate('dashboard')}
            />
          );
        } else {
          return (
            <div style={{ padding: '20px', textAlign: 'center' }}>
              <h2>Course Not Found</h2>
              <button onClick={() => handleNavigate('dashboard')}>
                Back to Dashboard
              </button>
            </div>
          );
        }
      
      // Other pages remain the same...
      default:
        // Default case: redirect to dashboard
        setCurrentPage('dashboard');
        if (isStaff) {
          return <StaffDashboard onNavigate={handleNavigate} />;
        } else if (isStudent) {
          return <StudentDashboard onNavigate={handleNavigate} />;
        }
        return <LoginForm />;
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', marginTop: '50px' }}>
        <h2>Loading...</h2>
      </div>
    );
  }

  return (
    <div className="App">
      {/* Always show Header, but pass appropriate props */}
      <Header 
        currentPage={user ? currentPage : null} 
        onNavigate={user ? handleNavigate : null}
        showUserInfo={!!user}
      />
      {renderCurrentPage()}
    </div>
  );
}

// Main App component wrapped with AuthProvider
function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;