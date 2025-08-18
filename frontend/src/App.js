import React from 'react';
import './App.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginForm from './components/LoginForm';
import UserDashboard from './components/UserDashboard';
import Header from './components/Header';

// Main app content that checks if user is logged in
function AppContent() {
  const { user, loading } = useAuth();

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
      {user ? <UserDashboard /> : <LoginForm />}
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