import React from 'react';
import { useAuth } from '../context/AuthContext';

function UserDashboard() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2>Welcome, {user.username}!</h2>
          <p>Role: {user.user_type === 'lecturer' ? 'Staff Member' : 'Student'}</p>
        </div>
        <button 
          onClick={handleLogout}
          style={{ 
            padding: '10px 20px', 
            backgroundColor: '#dc3545', 
            color: 'white', 
            border: 'none',
            cursor: 'pointer'
          }}
        >
          Logout
        </button>
      </div>
      
      <div style={{ border: '1px solid #ddd', padding: '20px', backgroundColor: '#f8f9fa' }}>
        <h3>User Information:</h3>
        <p><strong>User ID:</strong> {user.user_id}</p>
        <p><strong>Email:</strong> {user.email}</p>
        {user.user_type === 'lecturer' && (
          <p><strong>Lecturer ID:</strong> {user.lecturer_id}</p>
        )}
        {user.user_type === 'student' && (
          <p><strong>Student Number:</strong> {user.student_number}</p>
        )}
      </div>
      
      <div style={{ marginTop: '20px' }}>
        {user.user_type === 'lecturer' ? (
          <div>
            <h3>Staff Dashboard</h3>
            <p>Here you will be able to:</p>
            <ul>
              <li>Create and manage activities</li>
              <li>View class attendance</li>
              <li>Generate reports</li>
            </ul>
          </div>
        ) : (
          <div>
            <h3>Student Dashboard</h3>
            <p>Here you will be able to:</p>
            <ul>
              <li>Join activities with passwords</li>
              <li>View your attendance</li>
              <li>See class leaderboard</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserDashboard;