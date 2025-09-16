import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function Badges({ courseCode }) {
  const { user } = useAuth();
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  // Friendly, encouraging "comeback" badges to motivate students to rejoin lectures
  const getEncouragementBadges = () => {
    const svgStyle = { display: 'block', margin: '0 auto 10px', width: 56, height: 56 };

    const SeedSprout = (
      <svg viewBox="0 0 64 64" style={svgStyle} aria-hidden="true">
        <defs>
          <linearGradient id="sproutGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7ee787"/>
            <stop offset="100%" stopColor="#2ea043"/>
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill="#e6f6ee" stroke="#c6e8d6"/>
        <path d="M32 44c0-10 6-16 12-18-2 6-6 8-9 9-1 5-3 7-3 9z" fill="url(#sproutGrad)"/>
        <path d="M32 44c0-10-6-16-12-18 2 6 6 8 9 9 1 5 3 7 3 9z" fill="#3fb950"/>
        <ellipse cx="32" cy="46" rx="8" ry="2" fill="#b3d4c2"/>
      </svg>
    );

    const Campfire = (
      <svg viewBox="0 0 64 64" style={svgStyle} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#fff4e6" stroke="#ffe0b2"/>
        <path d="M32 16c6 6 8 10 4 16-2 3-4 4-4 8 0-4-2-5-4-8-4-6-2-10 4-16z" fill="#ff8a65"/>
        <path d="M22 48l20-6M22 42l20 6" stroke="#8d6e63" strokeWidth="3" strokeLinecap="round"/>
      </svg>
    );

    const Footsteps = (
      <svg viewBox="0 0 64 64" style={svgStyle} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#e8f1ff" stroke="#cfe0ff"/>
        <path d="M24 40c-3 0-6-2-6-5 0-3 2-5 5-5 3 0 5 2 5 5 0 3-1 5-4 5z" fill="#5b8def"/>
        <path d="M38 30c-3 0-6-2-6-5 0-3 2-5 5-5 3 0 5 2 5 5 0 3-1 5-4 5z" fill="#3b6de0"/>
      </svg>
    );

    const BalloonHeart = (
      <svg viewBox="0 0 64 64" style={svgStyle} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#ffe8f0" stroke="#ffd0df"/>
        <path d="M32 22c4-6 14-4 14 4 0 9-14 16-14 16S18 35 18 26c0-8 10-10 14-4z" fill="#ff6fae"/>
        <path d="M32 42v8" stroke="#ff6fae" strokeWidth="2"/>
        <path d="M32 50c-2 0-4 1-6 3" stroke="#ff6fae" strokeWidth="2" fill="none"/>
      </svg>
    );

    const Lifebuoy = (
      <svg viewBox="0 0 64 64" style={svgStyle} aria-hidden="true">
        <circle cx="32" cy="32" r="28" fill="#f0f7ff" stroke="#cfe0ff"/>
        <circle cx="32" cy="32" r="16" fill="#ffffff" stroke="#6fa8ff" strokeWidth="3"/>
        <path d="M32 6a26 26 0 0 1 18.385 7.615L44 20a16 16 0 0 0-12-6z" fill="#ff8aa0"/>
        <path d="M58 32a26 26 0 0 1-7.615 18.385L44 44a16 16 0 0 0 6-12z" fill="#ff8aa0"/>
        <path d="M32 58A26 26 0 0 1 13.615 50.385L20 44a16 16 0 0 0 12 6z" fill="#ff8aa0"/>
        <path d="M6 32A26 26 0 0 1 13.615 13.615L20 20a16 16 0 0 0-6 12z" fill="#ff8aa0"/>
      </svg>
    );

    return [
      {
        id: 'enc-1',
        name: 'Fresh Start 🌱',
        description: 'Join the next lecture and claim your comeback! We got you.',
        hint: 'Attend 1 lecture to unlock.',
        earned: false,
        icon: SeedSprout
      },
      {
        id: 'enc-2',
        name: 'Comeback Camper 🔥',
        description: 'Two lectures in a row starts your new streak!',
        hint: 'Attend 2 lectures back-to-back.',
        earned: false,
        icon: Campfire
      },
      {
        id: 'enc-3',
        name: 'First Step 👟',
        description: 'Pop in this week and say hi—badge unlocked!',
        hint: 'Attend any one upcoming lecture.',
        earned: true,
        icon: Footsteps
      },
      {
        id: 'enc-4',
        name: 'We Missed You 💗',
        description: 'Come back this week and get a warm welcome badge.',
        hint: 'Return to class at least once this week.',
        earned: false,
        icon: BalloonHeart
      }
      ,
      {
        id: 'enc-5',
        name: 'No Falling Behind 🛟',
        description: 'Hop back in—one session is all it takes to catch up!',
        hint: 'Attend the next lecture to stay on track.',
        earned: false,
        icon: Lifebuoy
      }
    ];
  };

  useEffect(() => {
    fetchBadges();
  }, [courseCode, user]);

  const fetchBadges = async () => {
    try {
      setLoading(true);
      // This would be replaced with your actual API endpoint
      const response = await axios.get(`http://localhost:5000/api/badges/${courseCode}/${user.student_number}`);
      // Remove badges we no longer want to display
      const serverBadges = (response.data.badges || []).filter(
        b => !/\b(speed\s*demon|top\s*performer)\b/i.test(b.name || '')
      );

      // Merge in encouraging badges without changing backend
      const encouragement = getEncouragementBadges();

      // If the user already has a strong attendance badge, mark the first comeback badge as earned to celebrate
      const hasAttendance = serverBadges.some(b => /attendance/i.test(b.name));
      if (hasAttendance) {
        encouragement[0] = { ...encouragement[0], earned: true, hint: 'Great to see you! Keep it going.' };
      }

      setBadges([...serverBadges, ...encouragement]);
    } catch (error) {
      console.error('Error fetching badges:', error);
      // Fallback data
      setBadges([
        { id: 1, name: 'Quiz Master', description: 'Completed 5 quizzes with perfect score', earned: true },
        { id: 2, name: 'Attendance King', description: 'Perfect attendance for 4 weeks', earned: true },
        
        ...getEncouragementBadges()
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
        {[...badges]
          .sort((a, b) => {
            if (a.earned === b.earned) return 0;
            return b.earned ? 1 : -1; // earned badges first
          })
          .map((badge) => (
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
            {badge.icon ? (
              <div>
                {badge.icon}
              </div>
            ) : (
              <div style={{ fontSize: '40px', marginBottom: '10px' }}>
                {badge.earned ? '🏆' : '🔒'}
              </div>
            )}
            <h4>{badge.name}</h4>
            <p style={{ fontSize: '14px', color: '#666' }}>{badge.description}</p>
            <p style={{ fontWeight: 'bold', color: badge.earned ? 'green' : 'gray' }}>
              {badge.earned ? 'Earned' : 'Not Earned'}
            </p>
            {!badge.earned && badge.hint && (
              <p style={{ fontSize: '12px', color: '#888', marginTop: '6px' }}>How to earn: {badge.hint}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Badges;