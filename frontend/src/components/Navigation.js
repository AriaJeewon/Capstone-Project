// Create this file: src/components/Navigation.js

import React from 'react';
import { useAuth } from '../context/AuthContext';

function Navigation({ currentPage, onNavigate }) {
  const { user, isStaff, isStudent } = useAuth();

  if (!user) return null; // Don't show navigation if not logged in

  const navStyle = {
    backgroundColor: '#f8f9fa',
    padding: '10px 0',
    borderBottom: '1px solid #ddd',
    marginBottom: '20px'
  };

  const navListStyle = {
    listStyle: 'none',
    display: 'flex',
    margin: 0,
    padding: '0 20px',
    gap: '20px'
  };

  const navItemStyle = {
    cursor: 'pointer',
    padding: '8px 12px',
    borderRadius: '4px',
    textDecoration: 'none',
    color: '#007bff'
  };

  const activeNavItemStyle = {
    ...navItemStyle,
    backgroundColor: '#007bff',
    color: 'white'
  };

  return (
    <nav style={navStyle}>
      <ul style={navListStyle}>
        {/* Dashboard link for everyone */}
        <li 
          style={currentPage === 'dashboard' ? activeNavItemStyle : navItemStyle}
          onClick={() => onNavigate('dashboard')}
        >
          Dashboard
        </li>

        {/* Staff-only navigation items */}
        {isStaff && (
          <>
            <li 
              style={currentPage === 'courses' ? activeNavItemStyle : navItemStyle}
              onClick={() => onNavigate('courses')}
            >
              My Courses
            </li>
            <li 
              style={currentPage === 'activities' ? activeNavItemStyle : navItemStyle}
              onClick={() => onNavigate('activities')}
            >
              Activities
            </li>
            <li 
              style={currentPage === 'reports' ? activeNavItemStyle : navItemStyle}
              onClick={() => onNavigate('reports')}
            >
              Reports
            </li>
          </>
        )}

        {/* Student-only navigation items */}
        {isStudent && (
          <>
            <li 
              style={currentPage === 'my-courses' ? activeNavItemStyle : navItemStyle}
              onClick={() => onNavigate('my-courses')}
            >
              My Courses
            </li>
            <li 
              style={currentPage === 'join-activity' ? activeNavItemStyle : navItemStyle}
              onClick={() => onNavigate('join-activity')}
            >
              Join Activity
            </li>
            <li 
              style={currentPage === 'attendance' ? activeNavItemStyle : navItemStyle}
              onClick={() => onNavigate('attendance')}
            >
              My Attendance
            </li>
            <li 
              style={currentPage === 'leaderboard' ? activeNavItemStyle : navItemStyle}
              onClick={() => onNavigate('leaderboard')}
            >
              Leaderboard
            </li>
          </>
        )}
      </ul>
    </nav>
  );
}

export default Navigation;