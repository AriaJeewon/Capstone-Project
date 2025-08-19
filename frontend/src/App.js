// Update your App.js file with this content
// This version uses your existing AuthContext without the advanced session management

import React, { useState } from 'react';
import './App.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginForm from './components/LoginForm';
import Header from './components/Header';
import Navigation from './components/Navigation';
import StaffDashboard from './pages/StaffDashboard';
import StudentDashboard from './pages/StudentDashboard';

// Main app content that handles navigation
function AppContent() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard');

  // Check if user is staff or student
  const isStaff = user?.user_type === 'lecturer';
  const isStudent = user?.user_type === 'student';

  // Handle navigation between different pages
  const handleNavigate = (page) => {
    setCurrentPage(page);
  };

  // Render the appropriate page based on current navigation
  const renderCurrentPage = () => {
    // If not logged in, show login
    if (!user) {
      return <LoginForm />;
    }

    switch (currentPage) {
      case 'dashboard':
        if (isStaff) {
          return <StaffDashboard />;
        } else if (isStudent) {
          return <StudentDashboard />;
        }
        break;
      
      case 'courses':
        if (isStaff) {
          return (
            <div style={{ padding: '20px' }}>
              <h2>My Courses</h2>
              <p>Course management page - Coming soon!</p>
            </div>
          );
        } else {
          return (
            <div style={{ padding: '20px', textAlign: 'center', color: 'red' }}>
              <h2>Access Denied</h2>
              <p>This page is only accessible to staff members.</p>
            </div>
          );
        }
      
      case 'activities':
        if (isStaff) {
          return (
            <div style={{ padding: '20px' }}>
              <h2>Activities</h2>
              <p>Activity management page - Coming soon!</p>
            </div>
          );
        } else {
          return (
            <div style={{ padding: '20px', textAlign: 'center', color: 'red' }}>
              <h2>Access Denied</h2>
              <p>This page is only accessible to staff members.</p>
            </div>
          );
        }
      
      case 'reports':
        if (isStaff) {
          return (
            <div style={{ padding: '20px' }}>
              <h2>Reports</h2>
              <p>Reports and analytics page - Coming soon!</p>
            </div>
          );
        } else {
          return (
            <div style={{ padding: '20px', textAlign: 'center', color: 'red' }}>
              <h2>Access Denied</h2>
              <p>This page is only accessible to staff members.</p>
            </div>
          );
        }
      
      case 'my-courses':
        if (isStudent) {
          return (
            <div style={{ padding: '20px' }}>
              <h2>My Courses</h2>
              <p>Student course view - Coming soon!</p>
            </div>
          );
        } else {
          return (
            <div style={{ padding: '20px', textAlign: 'center', color: 'red' }}>
              <h2>Access Denied</h2>
              <p>This page is only accessible to students.</p>
            </div>
          );
        }
      
      case 'join-activity':
        if (isStudent) {
          return (
            <div style={{ padding: '20px' }}>
              <h2>Join Activity</h2>
              <p>Activity participation page - Coming soon!</p>
            </div>
          );
        } else {
          return (
            <div style={{ padding: '20px', textAlign: 'center', color: 'red' }}>
              <h2>Access Denied</h2>
              <p>This page is only accessible to students.</p>
            </div>
          );
        }
      
      case 'attendance':
        if (isStudent) {
          return (
            <div style={{ padding: '20px' }}>
              <h2>My Attendance</h2>
              <p>Personal attendance tracking - Coming soon!</p>
            </div>
          );
        } else {
          return (
            <div style={{ padding: '20px', textAlign: 'center', color: 'red' }}>
              <h2>Access Denied</h2>
              <p>This page is only accessible to students.</p>
            </div>
          );
        }
      
      case 'leaderboard':
        if (isStudent) {
          return (
            <div style={{ padding: '20px' }}>
              <h2>Class Leaderboard</h2>
              <p>Competition and rankings - Coming soon!</p>
            </div>
          );
        } else {
          return (
            <div style={{ padding: '20px', textAlign: 'center', color: 'red' }}>
              <h2>Access Denied</h2>
              <p>This page is only accessible to students.</p>
            </div>
          );
        }
      
      default:
        if (isStaff) {
          return <StaffDashboard />;
        } else if (isStudent) {
          return <StudentDashboard />;
        }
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
      <Header />
      {user && (
        <Navigation currentPage={currentPage} onNavigate={handleNavigate} />
      )}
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