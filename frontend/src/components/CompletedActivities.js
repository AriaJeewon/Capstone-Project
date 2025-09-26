import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Component for displaying and managing student's completed activities
function CompletedActivities({ studentNumber, courseCode }) {
  // State for storing completed activities data
  const [completedActivities, setCompletedActivities] = useState([]);
  // State to track loading status during data fetching
  const [loading, setLoading] = useState(true);
  // State to track which activity is currently selected
  const [selectedActivity, setSelectedActivity] = useState(null);
  // State for storing quiz answers when viewing detailed results
  const [quizAnswers, setQuizAnswers] = useState(null);
  // State to control visibility of answers modal
  const [showAnswersModal, setShowAnswersModal] = useState(false);
  // State for search functionality to filter activities
  const [searchTerm, setSearchTerm] = useState('');

  // Effect hook to fetch completed activities when studentNumber or courseCode changes
  useEffect(() => {
    if (studentNumber) {
      fetchCompletedActivities();
    }
  }, [studentNumber, courseCode]);

  // Fetches completed activities from the API
  const fetchCompletedActivities = async () => {
    try {
      let url = `http://localhost:5000/api/students/${studentNumber}/completed-activities`;
      if (courseCode) {
        url += `/${courseCode}`;
      }
      const response = await axios.get(url);
      const activities = response.data.completed_activities || [];
      
      // Sort activities by scheduled activity date (most recent first)
      const sortedActivities = activities.sort((a, b) => {
        const dateA = a.date_of_activity ? new Date(a.date_of_activity) : new Date(0);
        const dateB = b.date_of_activity ? new Date(b.date_of_activity) : new Date(0);
        
        // Handle invalid dates
        if (isNaN(dateA.getTime()) && isNaN(dateB.getTime())) return 0;
        if (isNaN(dateA.getTime())) return 1; // Put invalid dates at the end
        if (isNaN(dateB.getTime())) return -1;
        
        return dateB - dateA; // Most recent first
      });
      
      setCompletedActivities(sortedActivities);
    } catch (error) {
      console.error('Error fetching completed activities:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handles viewing detailed answers for a specific quiz activity
  const handleViewAnswers = async (activityId) => {
    try {
      const response = await axios.get(`http://localhost:5000/api/activities/${activityId}/answers?student_number=${studentNumber}`);
      setQuizAnswers(response.data);
      setShowAnswersModal(true);
    } catch (error) {
      console.error('Error fetching quiz answers:', error);
      alert('Error loading quiz answers');
    }
  };

  // Utility function to format dates for display
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Loading state display
  if (loading) {
    return <div className="loading">Loading completed activities...</div>;
  }

  return (
    <div className="completed-activities-container">
      {/* Header section with title and refresh button */}
      <div className="activities-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3>📚 My Completed Activities</h3>
            <p>
              {courseCode 
                ? `Completed in ${courseCode}: ${completedActivities.length} activities`
                : `Total completed: ${completedActivities.length} activities`
              }
            </p>
          </div>
          <button 
            onClick={() => {
              setLoading(true);
              fetchCompletedActivities();
            }}
            style={{
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Search bar for filtering activities */}
      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="🔍 Search completed activities by name, type, or date..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            width: '100%',
            padding: '12px 16px',
            border: '2px solid #e1e5e9',
            borderRadius: '8px',
            fontSize: '16px',
            boxSizing: 'border-box',
            transition: 'border-color 0.2s ease'
          }}
          onFocus={(e) => e.target.style.borderColor = '#74cc00'}
          onBlur={(e) => e.target.style.borderColor = '#e1e5e9'}
        />
      </div>

      {(() => {
        // Filter activities based on search term
        const filteredActivities = completedActivities.filter(activity => {
          if (!searchTerm) return true;
          const searchLower = searchTerm.toLowerCase();
          const activityName = (activity.activity_name || '').toLowerCase();
          const activityType = (activity.activity_type || '').toLowerCase();
          const activityDate = formatDate(activity.date_of_activity).toLowerCase();
          
          return activityName.includes(searchLower) || 
                 activityType.includes(searchLower) || 
                 activityDate.includes(searchLower);
        });

        // Display message when no activities match search
        if (filteredActivities.length === 0 && searchTerm) {
          return (
            <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
              <h4>No activities found</h4>
              <p>No completed activities match your search criteria. Try a different search term.</p>
            </div>
          );
        }

        // Display message when no activities are available
        if (filteredActivities.length === 0) {
          return (
            <div className="no-activities">
              <p>You haven't completed any activities yet.</p>
            </div>
          );
        }

        // Render the grid of activity cards
        return (
          <div className="activities-list">
          {filteredActivities.map((activity, index) => (
            <div key={activity.activity_id} className="activity-card">
              <div className="activity-header">
                <div className="activity-info">
                  <h4>
                    {activity.activity_type === 'quiz' ? '📝' : '🎮'} {activity.activity_name}
                  </h4>
                  <p className="activity-type">
                    {activity.activity_type === 'quiz' ? 'Quiz' : 'Game'}
                  </p>
                </div>
                <div className="activity-score">
                  <span className={`score-badge ${activity.score >= 80 ? 'excellent' : activity.score >= 60 ? 'good' : 'needs-improvement'}`}>
                    {activity.score}%
                  </span>
                </div>
              </div>
              
              <div className="activity-details">
                <div className="detail-row">
                  <span className="label">Completed:</span>
                  <span className="value">{formatDate(activity.completed_at)}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Activity Date:</span>
                  <span className="value">{formatDate(activity.date_of_activity)}</span>
                </div>
              </div>

              {/* Show view answers button only for quiz activities */}
              {activity.activity_type === 'quiz' && (
                <div className="activity-actions">
                  <button 
                    onClick={() => handleViewAnswers(activity.activity_id)}
                    className="btn-primary"
                  >
                    📋 View Answers
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
        );
      })()}

      {/* Modal for displaying detailed quiz answers */}
      {showAnswersModal && quizAnswers && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 9999,
            backdropFilter: 'blur(2px)'
          }}
          onClick={() => setShowAnswersModal(false)}
        >
          <div 
            style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '24px',
              maxWidth: '800px',
              maxHeight: '80vh',
              width: '90%',
              overflow: 'auto',
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header with title and close button */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px',
              borderBottom: '2px solid #e9ecef',
              paddingBottom: '12px'
            }}>
              <h3 style={{ margin: 0, color: '#495057' }}>📝 Quiz Answers Review</h3>
              <button
                onClick={() => setShowAnswersModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#6c757d',
                  padding: '4px 8px'
                }}
              >
                ✕
              </button>
            </div>

            {/* Quiz summary section with statistics */}
            <div className="quiz-summary" style={{ backgroundColor: '#f8f9fa', padding: '16px', borderRadius: 8, border: '1px solid #dee2e6', marginBottom: '20px' }}>
              <h5 style={{ margin: '0 0 12px 0', color: '#495057' }}>Quiz Summary</h5>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 24, fontWeight: 'bold', color: '#007bff' }}>{quizAnswers.correct_answers}</div>
                  <div style={{ fontSize: 14, color: '#666' }}>Correct</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 24, fontWeight: 'bold', color: '#28a745' }}>{quizAnswers.total_questions}</div>
                  <div style={{ fontSize: 14, color: '#666' }}>Total Questions</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 24, fontWeight: 'bold', color: '#ffc107' }}>{quizAnswers.score_percentage}%</div>
                  <div style={{ fontSize: 14, color: '#666' }}>Score</div>
                </div>
              </div>
            </div>

            {/* Detailed question-by-question review */}
            <div className="questions-answers">
              <h5 style={{ margin: '0 0 16px 0', color: '#495057' }}>Question-by-Question Review</h5>
              {quizAnswers.questions.map((q, index) => (
                <div key={index} className="question-answer" style={{ 
                  backgroundColor: q.is_correct ? '#d4edda' : '#f8d7da', 
                  border: `1px solid ${q.is_correct ? '#c3e6cb' : '#f5c6cb'}`, 
                  borderRadius: 8, 
                  padding: 16, 
                  marginBottom: 16 
                }}>
                  <div style={{ marginBottom: 12 }}>
                    <strong style={{ color: '#495057', fontSize: '16px' }}>Question {q.question_number}: {q.question_text}</strong>
                  </div>
                  
                  {/* Check if this is a multiple choice question with options */}
                  {q.quest_type === 'multiple_choice' && q.options && q.options.length > 0 ? (
                    <div>
                      <div style={{ marginBottom: 12 }}>
                        <strong style={{ color: '#495057', display: 'block', marginBottom: 8 }}>Options:</strong>
                        <div style={{ display: 'grid', gap: 8 }}>
                          {q.options.map((option, optIndex) => {
                            const isCorrect = option === q.correct_answer;
                            const isStudentChoice = option === q.student_answer;
                            
                            return (
                              <div
                                key={optIndex}
                                style={{
                                  padding: '12px',
                                  borderRadius: '6px',
                                  border: '2px solid',
                                  backgroundColor: isCorrect ? '#d4edda' : isStudentChoice ? '#fff3cd' : 'white',
                                  borderColor: isCorrect ? '#28a745' : isStudentChoice ? '#ffc107' : '#dee2e6',
                                  position: 'relative'
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <span style={{ 
                                    fontWeight: 'bold', 
                                    color: isCorrect ? '#28a745' : isStudentChoice ? '#856404' : '#495057',
                                    minWidth: '20px'
                                  }}>
                                    {String.fromCharCode(65 + optIndex)}.
                                  </span>
                                  <span style={{ 
                                    color: isCorrect ? '#28a745' : isStudentChoice ? '#856404' : '#495057',
                                    fontWeight: isCorrect || isStudentChoice ? 'bold' : 'normal'
                                  }}>
                                    {option}
                                  </span>
                                  {isCorrect && (
                                    <span style={{ 
                                      color: '#28a745', 
                                      fontWeight: 'bold',
                                      marginLeft: 'auto'
                                    }}>
                                      ✅ Correct
                                    </span>
                                  )}
                                  {isStudentChoice && !isCorrect && (
                                    <span style={{ 
                                      color: '#dc3545', 
                                      fontWeight: 'bold',
                                      marginLeft: 'auto'
                                    }}>
                                      ❌ Your Choice
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      
                      {/* Result indicator for the question */}
                      <div style={{ 
                        padding: '12px', 
                        backgroundColor: '#f8f9fa', 
                        borderRadius: '6px',
                        border: '1px solid #dee2e6'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontWeight: 'bold', color: '#495057' }}>Result:</span>
                          <span style={{ 
                            color: q.is_correct ? '#28a745' : '#dc3545',
                            fontWeight: 'bold',
                            fontSize: '16px'
                          }}>
                            {q.is_correct ? '✅ Correct' : '❌ Incorrect'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Fallback for non-multiple choice or questions without options */
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                      <div>
                        <strong style={{ color: '#28a745', display: 'block', marginBottom: 8 }}>✅ Correct Answer:</strong>
                        <p style={{ 
                          margin: 0, 
                          padding: 12, 
                          backgroundColor: 'white', 
                          borderRadius: 6, 
                          border: '1px solid #c3e6cb',
                          fontSize: '14px'
                        }}>{q.correct_answer}</p>
                      </div>
                      <div>
                        <strong style={{ color: q.is_correct ? '#28a745' : '#dc3545', display: 'block', marginBottom: 8 }}>
                          {q.is_correct ? '✅' : '❌'} Your Answer:
                        </strong>
                        <p style={{ 
                          margin: 0, 
                          padding: 12, 
                          backgroundColor: 'white', 
                          borderRadius: 6, 
                          border: `1px solid ${q.is_correct ? '#c3e6cb' : '#f5c6cb'}`,
                          fontSize: '14px'
                        }}>{q.student_answer || 'No answer provided'}</p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Modal footer with close button */}
            <div style={{ textAlign: 'center', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid #e9ecef' }}>
              <button
                onClick={() => setShowAnswersModal(false)}
                style={{
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: '600'
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CompletedActivities;