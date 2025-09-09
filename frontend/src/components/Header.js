/**
 * Header Component
 *
 * This component renders the main header bar that appears on all pages.
 * It displays the Motiv-∞ logo on the left, page title in center, and user info on right.
 *
 * Features:
 * - Motiv-∞ logo on left (clickable to return to dashboard when logged in)
 * - Page title centered
 * - User greeting on right side (when logged in)
 * - Responsive design for mobile devices
 */

import React from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './Header.css';

function Header({ currentPage, onNavigate, showUserInfo }) {
  // Get current user information from authentication context
  const { user, logout } = useAuth();
  
  // Handle logo click to navigate to dashboard (only when logged in)
  const handleLogoClick = () => {
    if (onNavigate) {
      onNavigate('dashboard');
    }
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      await axios.post('http://localhost:5000/api/auth/logout');
      logout();
    } catch (error) {
      console.error('Logout error:', error);
      // Still logout locally even if server request fails
      logout();
    }
  };

  return (
    <header className="header">
      {/* Main Header Content - Contains logo, title, and user details */}
      <div className="header-content">
        {/* Left: Motiv-∞ Logo */}
        <div 
          className="logo" 
          onClick={handleLogoClick} 
          style={{cursor: onNavigate ? 'pointer' : 'default'}}
        >
          <span className="logo-text">M o t i v -</span>
          <img 
            src="/Images/Logo.png" 
            alt="Logo" 
            className="logo-image"
          />
        </div>
        
        {/* Center: Page Title */}
        {/*showUserInfo && (
          <div className="center-title">
            {currentPage === 'Home' ? 'Home' : 
             currentPage === 'courses' ? 'My Courses' :
             currentPage === 'activities' ? 'Activities' :
             currentPage === 'reports' ? 'Reports' :
             currentPage === 'my-courses' ? 'My Courses' :
             currentPage === 'join-activity' ? 'Join Activity' :
             currentPage === 'attendance' ? 'My Attendance' :
             currentPage === 'leaderboard' ? 'Leaderboard' : 'Home'}
          </div>
        )*/}
        
        {/* Right: User Greeting and Logout (only when logged in) */}
        {showUserInfo && user && (
          <div className="user-greeting">
            <span>Welcome back, {user.username}!</span>
            <button 
              onClick={handleLogout}
              className="logout-button"
              title="Logout"
            >
              🚪 Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;