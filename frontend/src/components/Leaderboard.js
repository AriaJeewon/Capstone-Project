import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Leaderboard({ courseCode }) {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, [courseCode]);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      // This would be replaced with your actual API endpoint
      const response = await axios.get(`http://localhost:5000/api/leaderboard/${courseCode}`);
      setLeaderboard(response.data.leaderboard || []);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      // Fallback data
      setLeaderboard([
        { rank: 1, student_name: 'John Doe', student_number: 'STU001', total_score: 95 },
        { rank: 2, student_name: 'Jane Smith', student_number: 'STU002', total_score: 88 },
        { rank: 3, student_name: 'Bob Johnson', student_number: 'STU003', total_score: 82 }
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading leaderboard...</div>;
  }

  return (
    <div>
      <h3>Leaderboard for {courseCode}</h3>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8f9fa' }}>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Rank</th>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Student</th>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Score</th>
            </tr>
          </thead>
          <tbody>
            {leaderboard.map((student) => (
              <tr key={student.student_number}>
                <td style={{ padding: '12px', borderBottom: '1px solid #ddd' }}>
                  {student.rank === 1 ? '🥇' : student.rank === 2 ? '🥈' : student.rank === 3 ? '🥉' : student.rank}
                </td>
                <td style={{ padding: '12px', borderBottom: '1px solid #ddd' }}>
                  {student.student_name} ({student.student_number})
                </td>
                <td style={{ padding: '12px', borderBottom: '1px solid #ddd' }}>
                  {student.total_score} points
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Leaderboard;