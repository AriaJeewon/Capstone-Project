import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

// Component for displaying gamified badges and achievements for student progress
function Badges({ courseCode }) {
  // Get current user from authentication context
  const { user } = useAuth();
  // State for storing badge data including badges, weekly stats, and achievements
  const [badgeData, setBadgeData] = useState({
    badges: [],
    weekly_stats: {},
    current_week: {},
    recent_achievements: [],
    is_new_student: false
  });
  // State to track loading status during API calls
  const [loading, setLoading] = useState(true);
  // State to store any error messages from API calls
  const [error, setError] = useState(null);

  // Effect hook to fetch badge data when courseCode or user changes
  useEffect(() => {
    if (courseCode && user?.student_number) {
      fetchBadges();
    }
  }, [courseCode, user]);

  // Fetches badge data from the API for the current student and course
  const fetchBadges = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log(`Fetching badges for course: ${courseCode}, student: ${user.student_number}`);
      
      // API call to get badge progress and achievements
      const response = await axios.get(
        `http://localhost:5000/api/badges/${courseCode}/${user.student_number}`
      );
      
      console.log('Badge response:', response.data);
      setBadgeData(response.data);
    } catch (err) {
      console.error('Error fetching badges:', err);
      setError(`Failed to load badges: ${err.message}`);
      
      // Fallback data for development when API is unavailable
      setBadgeData({
        badges: [
          {
            id: 'weekly_attendance',
            name: 'Weekly Attendance Star',
            description: 'Complete all activities this week',
            criteria: 'Complete 3 or more activities this week',
            icon: '⭐',
            earned: false,
            progress: 1,
            target: 3,
            progress_text: '1/3 activities completed',
            disabled: false,
            week_start: '2024-01-15',
            week_end: '2024-01-21'
          },
          {
            id: 'we_missed_you',
            name: 'We Missed You',
            description: 'Come back this week and get a warm welcome badge',
            criteria: 'Return to class at least once this week after being absent',
            icon: '💗',
            earned: false,
            progress: 0,
            target: 1,
            progress_text: 'Return after a break',
            disabled: false,
            week_start: '2024-01-15',
            week_end: '2024-01-21'
          },
          {
            id: 'comeback_camper',
            name: 'Comeback Camper',
            description: 'Two activities in a row starts your new streak!',
            criteria: 'Complete 2 activities back-to-back this week',
            icon: '🔥',
            earned: false,
            progress: 0,
            target: 1,
            progress_text: 'Complete 2 activities in a row',
            disabled: false,
            week_start: '2024-01-15',
            week_end: '2024-01-21'
          }
        ],
        weekly_stats: {
          total_activities: 1,
          quiz_count: 0,
          game_count: 1,
          high_scores: 0,
          perfect_scores: 0,
          completion_days: 1,
          early_completions: 0,
          last_week_count: 0
        },
        current_week: {
          start: '2024-01-15',
          end: '2024-01-21'
        },
        recent_achievements: [],
        is_new_student: false
      });
    } finally {
      setLoading(false);
    }
  };

  // Determines background color based on badge status (earned, in progress, or disabled)
  const getBadgeStatusColor = (badge) => {
    if (badge.disabled) return '#f8f9fa';
    if (badge.earned) return '#d4edda';
    return '#fff3cd';
  };

  // Determines border color based on badge status
  const getBadgeBorderColor = (badge) => {
    if (badge.disabled) return '#dee2e6';
    if (badge.earned) return '#c3e6cb';
    return '#ffeaa7';
  };

  // Calculates progress percentage for progress bar display
  const getProgressPercentage = (badge) => {
    if (badge.disabled) return 0;
    return Math.min((badge.progress / badge.target) * 100, 100);
  };

  // Formats week range dates for display
  const formatWeekRange = (weekStart, weekEnd) => {
    const start = new Date(weekStart);
    const end = new Date(weekEnd);
    return `${start.toLocaleDateString()} - ${end.toLocaleDateString()}`;
  };

  // Loading state with spinner animation
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <h3>Loading your weekly badges...</h3>
        <div style={{ 
          border: '4px solid #f3f3f3',
          borderTop: '4px solid #007bff',
          borderRadius: '50%',
          width: '40px',
          height: '40px',
          animation: 'spin 1s linear infinite',
          margin: '20px auto'
        }}></div>
      </div>
    );
  }

  // Error state with retry button
  if (error) {
    return (
      <div style={{
        backgroundColor: '#f8d7da',
        color: '#721c24',
        padding: '20px',
        borderRadius: '8px',
        textAlign: 'center'
      }}>
        <h4>Unable to load badges</h4>
        <p>{error}</p>
        <button 
          onClick={fetchBadges}
          style={{
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Try Again
        </button>
      </div>
    );
  }

  // Main component rendering
  return (
    <div>
      {/* Header section with week information and motivational message */}
      <div style={{ 
        background: 'linear-gradient(135deg, #74cc00, #5ba300)',
        color: 'white',
        padding: '25px', 
        borderRadius: '10px', 
        marginBottom: '25px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
      }}>
        <h2 style={{
          margin: '0 0 10px 0',
          fontSize: '28px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          justifyContent: 'center'
        }}>
          🏆 Weekly Badges
        </h2>
        <p style={{
          margin: '0',
          opacity: '0.9',
          fontSize: '16px',
          fontWeight: 'bold'
        }}>
          Week of {formatWeekRange(badgeData.current_week.start, badgeData.current_week.end)}
        </p>
        {/* Special message for new students */}
        {badgeData.is_new_student && (
          <p style={{ 
            color: 'white', 
            backgroundColor: 'linear-gradient(135deg, #74cc00, #5ba300)', 
            padding: '8px', 
            borderRadius: '4px',
            margin: '10px 0',
            fontSize: '14px'
          }}>
            🎯 Complete your first activity to unlock badges!
          </p>
        )}
      </div>

      {/* Weekly stats summary grid showing key metrics */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', 
        gap: '10px',
        marginBottom: '20px'
      }}>
        <div style={{ textAlign: 'center', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#007bff' }}>
            {badgeData.weekly_stats.total_activities}
          </div>
          <div style={{ fontSize: '12px', color: '#6c757d' }}>Activities</div>
        </div>
        <div style={{ textAlign: 'center', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#28a745' }}>
            {badgeData.weekly_stats.high_scores}
          </div>
          <div style={{ fontSize: '12px', color: '#6c757d' }}>High Scores</div>
        </div>
        <div style={{ textAlign: 'center', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#ffc107' }}>
            {badgeData.weekly_stats.completion_days}
          </div>
          <div style={{ fontSize: '12px', color: '#6c757d' }}>Active Days</div>
        </div>
        <div style={{ textAlign: 'center', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#dc3545' }}>
            {badgeData.weekly_stats.perfect_scores}
          </div>
          <div style={{ fontSize: '12px', color: '#6c757d' }}>Perfect Scores</div>
        </div>
      </div>

      {/* Grid of available badges with progress indicators */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
        gap: '20px',
        marginBottom: '30px'
      }}>
        {badgeData.badges.map((badge) => (
          <div 
            key={badge.id} 
            style={{ 
              padding: '20px', 
              border: `2px solid ${getBadgeBorderColor(badge)}`,
              borderRadius: '12px', 
              backgroundColor: getBadgeStatusColor(badge),
              opacity: badge.disabled ? 0.6 : 1,
              transition: 'all 0.3s ease',
              position: 'relative'
            }}
          >
            {/* Badge header with icon and name */}
            <div style={{ textAlign: 'center', marginBottom: '15px' }}>
              <div style={{ fontSize: '40px', marginBottom: '8px' }}>
                {badge.icon}
              </div>
              <h4 style={{ 
                margin: '0 0 5px 0', 
                color: badge.disabled ? '#6c757d' : badge.earned ? '#155724' : '#856404'
              }}>
                {badge.name}
              </h4>
              <p style={{ 
                fontSize: '14px', 
                color: '#6c757d',
                margin: '0 0 10px 0'
              }}>
                {badge.description}
              </p>
            </div>

            {/* Progress bar showing completion status */}
            {!badge.disabled && (
              <div style={{ marginBottom: '15px' }}>
                <div style={{
                  backgroundColor: '#e9ecef',
                  borderRadius: '10px',
                  padding: '3px',
                  marginBottom: '8px'
                }}>
                  <div style={{
                    backgroundColor: badge.earned ? '#28a745' : '#007bff',
                    height: '8px',
                    borderRadius: '8px',
                    width: `${getProgressPercentage(badge)}%`,
                    transition: 'width 0.3s ease'
                  }}></div>
                </div>
                <p style={{ 
                  fontSize: '12px', 
                  color: '#6c757d', 
                  margin: '0',
                  textAlign: 'center'
                }}>
                  {badge.progress_text}
                </p>
              </div>
            )}

            {/* Badge status indicator (earned, in progress, or locked) */}
            <div style={{ textAlign: 'center' }}>
              {badge.disabled ? (
                <div style={{ 
                  color: '#6c757d', 
                  fontSize: '14px',
                  fontStyle: 'italic'
                }}>
                  🔒 Complete an activity to unlock
                </div>
              ) : badge.earned ? (
                <div style={{ 
                  color: '#155724', 
                  fontWeight: 'bold',
                  fontSize: '14px'
                }}>
                  ✅ Earned this week!
                </div>
              ) : (
                <div style={{ 
                  color: '#856404', 
                  fontSize: '14px'
                }}>
                  🎯 Keep going!
                </div>
              )}
            </div>

            {/* Criteria section explaining how to earn the badge */}
            <div style={{ 
              marginTop: '15px', 
              padding: '10px', 
              backgroundColor: 'rgba(0,0,0,0.05)', 
              borderRadius: '6px',
              fontSize: '12px',
              color: '#6c757d'
            }}>
              <strong>How to earn:</strong> {badge.criteria}
            </div>
          </div>
        ))}
      </div>

      {/* Section displaying recently earned achievements */}
      {badgeData.recent_achievements.length > 0 && (
        <div style={{ marginTop: '30px' }}>
          <h4>Recent Achievements</h4>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', 
            gap: '15px',
            marginTop: '15px'
          }}>
            {badgeData.recent_achievements.map((achievement, index) => (
              <div key={index} style={{
                padding: '15px',
                backgroundColor: '#d4edda',
                borderRadius: '8px',
                textAlign: 'center',
                border: '1px solid #c3e6cb'
              }}>
                <div style={{ fontSize: '24px', marginBottom: '5px' }}>
                  {achievement.badge_icon}
                </div>
                <p style={{ margin: '0 0 5px 0', fontWeight: 'bold', fontSize: '14px' }}>
                  {achievement.badge_name}
                </p>
                <p style={{ margin: '0', fontSize: '12px', color: '#6c757d' }}>
                  Week of {new Date(achievement.week_start).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Help section with tips for earning badges */}
      <div style={{ 
        marginTop: '30px', 
        padding: '20px', 
        backgroundColor: '#f8f9fa', 
        borderRadius: '8px',
        fontSize: '14px',
        color: '#6c757d'
      }}>
        <h2 style={{ color: '#495057', marginTop: '0' }}>💡 Badge Tips</h2>
        <ul style={{ margin: '10px 0', paddingLeft: '20px', fontSize: '16px', listStyle: 'none' }}>
          <li>Badges refresh every Monday - start fresh each week!</li>
          <li>Return after a break to earn the "We Missed You" badge</li>
          <li>Complete activities back-to-back to become a Comeback Camper</li>
          <li>Try both quizzes and games to become an Activity Explorer</li>
          <li>Score 100% on any quiz to earn the Perfect Score badge</li>
          <li>Complete activities on different days to earn the Consistency Champion badge</li>
        </ul>
      </div>
    </div>
  );
}

export default Badges;