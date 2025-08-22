/**
 * LoginForm Component
 *
 * This component renders the login screen for the course engagement system using a custom
 * login image background. The login form is positioned inside the cloud area of the image
 * for an integrated, visually appealing design.
 *
 * Features:
 * - Custom Login.png image fitted to screen without scrolling
 * - Login form positioned inside the cloud area of the image
 * - Motiv-∞ logo with custom logo image in top-left corner
 * - Form validation and error handling
 * - Loading states during authentication
 * - Test account information display
 */

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './LoginForm.css';

function LoginForm() {
  // State management for form inputs and UI feedback
  const [username, setUsername] = useState('');        // Stores the username input value
  const [password, setPassword] = useState('');        // Stores the password input value
  const [error, setError] = useState('');              // Stores any authentication error messages
  const [loading, setLoading] = useState(false);       // Tracks whether login is in progress
  
  // Get login function from authentication context
  const { login } = useAuth();

  /**
   * Handles form submission for user authentication
   * @param {Event} e - The form submission event
   */
  const handleSubmit = async (e) => {
    e.preventDefault();           // Prevent default form submission
    setError('');                // Clear any previous error messages
    setLoading(true);            // Show loading state

    // Attempt to authenticate the user
    const result = await login(username, password);
    
    // If login fails, display the error message
    if (!result.success) {
      setError(result.error);
    }
    // If successful, the user state will update and the app will re-render automatically
    
    setLoading(false);           // Hide loading state
  };

  return (
    <div className="login-container">

      {/* Login Image Background - Uses the Login.png image fitted to screen */}
      <div className="login-image-background">
        <img 
          src="/Images/Login.png" 
          alt="Login Background" 
          className="login-background-image"
        />
        
        {/* Login Form Overlay - Positioned inside the cloud area of the image */}
        <div className="login-form-overlay">
          {/* Error Message Display - Shows authentication errors */}
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
          
          {/* Login Form - Collects user credentials */}
          <form onSubmit={handleSubmit} className="login-form">
            {/* Username Input Field */}
            <div className="form-group">
              <label>Username:</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={loading}
                className="form-input"
                placeholder="Enter your username"
              />
            </div>
            
            {/* Password Input Field */}
            <div className="form-group">
              <label>Password:</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                className="form-input"
                placeholder="Enter your password"
              />
            </div>
            
            {/* Submit Button - Triggers authentication */}
            <button 
              type="submit" 
              disabled={loading}
              className="login-button"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>
      </div>

      {/* Test Accounts - Development/testing information (if needed) */}
      {/* Uncomment this section if you want to show test account info
      <div className="test-accounts">
        <h4>Test Accounts</h4>
        <p><strong>Student:</strong> student / password</p>
        <p><strong>Instructor:</strong> instructor / password</p>
      </div>
      */}
    </div>
  );
}

export default LoginForm;