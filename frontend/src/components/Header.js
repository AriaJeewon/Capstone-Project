import React from 'react';
import { useAuth } from '../context/AuthContext';

function Header() {
  const { user } = useAuth();

  return (
    <header style={{ 
      backgroundColor: '#007bff', 
      color: 'white', 
      padding: '1rem',
      marginBottom: '20px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Course Engagement System</h1>
        {user && (
          <div>
            <span>Logged in as: {user.username} ({user.user_type})</span>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;