import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function Badges({ courseCode }) {
  const { user } = useAuth();
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBadges();
  }, [courseCode, user]);

  const fetchBadges = async () => {
    try {
      setLoading(true);
      // This would be replaced with your actual API endpoint
      const response = await axios.get(`http://localhost:5000/api/badges/${courseCode}/${user.student_number}`);
      setBadges(response.data.badges || []);
    } catch (error) {
      console.error('Error fetching badges:', error);
      // Fallback data
      setBadges([
        { id: 1, name: 'Quiz Master', description: 'Completed 5 quizzes with perfect score', earned: true },
        { id: 2, name: 'Attendance King', description: 'Perfect attendance for 4 weeks', earned: true },
        { id: 3, name: 'Speed Demon', description: 'Completed activity in record time', earned: false },
        { id: 4, name: 'Top Performer', description: 'Ranked #1 in the leaderboard', earned: true }
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading badges...</div>;
  }

  return (
    <div>
      <h3>Your Badges for {courseCode}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
        {badges.map((badge) => (
          <div 
            key={badge.id} 
            style={{ 
              padding: '20px', 
              border: '1px solid #ddd', 
              borderRadius: '8px', 
              textAlign: 'center',
              opacity: badge.earned ? 1 : 0.5
            }}
          >
            <div style={{ fontSize: '40px', marginBottom: '10px' }}>
              {badge.earned ? '🏆' : '🔒'}
            </div>
            <h4>{badge.name}</h4>
            <p style={{ fontSize: '14px', color: '#666' }}>{badge.description}</p>
            <p style={{ fontWeight: 'bold', color: badge.earned ? 'green' : 'gray' }}>
              {badge.earned ? 'Earned' : 'Not Earned'}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Badges;