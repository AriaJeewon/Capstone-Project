import React, { useState, useEffect } from 'react';
import axios from 'axios';

function CompletedActivities({ studentNumber, courseCode }) {
  const [completedActivities, setCompletedActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState(null);
  const [showAnswers, setShowAnswers] = useState(false);

  useEffect(() => {
    if (studentNumber) {
      fetchCompletedActivities();
    }
  }, [studentNumber, courseCode]);

  const fetchCompletedActivities = async () => {
    try {
      let url = `http://localhost:5000/api/students/${studentNumber}/completed-activities`;
      if (courseCode) {
        url += `/${courseCode}`;
      }
      const response = await axios.get(url);
      setCompletedActivities(response.data.completed_activities);
    } catch (error) {
      console.error('Error fetching completed activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewAnswers = async (activityId) => {
    try {
      const response = await axios.get(`http://localhost:5000/api/activities/${activityId}/answers?student_number=${studentNumber}`);
      setQuizAnswers(response.data);
      setShowAnswers(true);
    } catch (error) {
      console.error('Error fetching quiz answers:', error);
      alert('Error loading quiz answers');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <div className="loading">Loading completed activities...</div>;
  }

  return (
    <div className="completed-activities-container">
      <div className="activities-header">
        <h3>📚 My Completed Activities</h3>
        <p>
          {courseCode 
            ? `Completed in ${courseCode}: ${completedActivities.length} activities`
            : `Total completed: ${completedActivities.length} activities`
          }
        </p>
      </div>

      {completedActivities.length === 0 ? (
        <div className="no-activities">
          <p>You haven't completed any activities yet.</p>
        </div>
      ) : (
        <div className="activities-list">
          {completedActivities.map((activity, index) => (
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

              {activity.activity_type === 'quiz' && (
                <div className="activity-actions">
                  <button 
                    onClick={() => handleViewAnswers(activity.activity_id)}
                    className="btn-view-answers"
                  >
                    📋 View Answers
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Quiz Answers Modal */}
      {showAnswers && quizAnswers && (
        <div className="quiz-answers-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h3>📋 Quiz Answers - {quizAnswers.quiz_name}</h3>
              <button 
                onClick={() => setShowAnswers(false)}
                className="close-button"
              >
                ✕
              </button>
            </div>
            
            <div className="quiz-summary">
              <div className="summary-stats">
                <div className="stat">
                  <span className="stat-number">{quizAnswers.correct_answers}</span>
                  <span className="stat-label">Correct</span>
                </div>
                <div className="stat">
                  <span className="stat-number">{quizAnswers.total_questions}</span>
                  <span className="stat-label">Total</span>
                </div>
                <div className="stat">
                  <span className="stat-number">{quizAnswers.score_percentage}%</span>
                  <span className="stat-label">Score</span>
                </div>
              </div>
            </div>

            <div className="questions-answers">
              {quizAnswers.questions.map((q, index) => (
                <div key={index} className={`question-answer ${q.is_correct ? 'correct' : 'incorrect'}`}>
                  <div className="question-header">
                    <strong>Question {q.question_number}: {q.question_text}</strong>
                  </div>
                  <div className="answers-grid">
                    <div className="answer-section">
                      <strong className="answer-label correct">✅ Correct Answer:</strong>
                      <p className="answer-text">{q.correct_answer}</p>
                    </div>
                    <div className="answer-section">
                      <strong className={`answer-label ${q.is_correct ? 'correct' : 'incorrect'}`}>
                        {q.is_correct ? '✅' : '❌'} Your Answer:
                      </strong>
                      <p className="answer-text">{q.student_answer || 'No answer provided'}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CompletedActivities;
