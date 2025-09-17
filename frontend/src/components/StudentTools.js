import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './StudentTools.css';

function StudentTools({ courseCode }) {
  const { user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [password, setPassword] = useState('');
  const [submissionStatus, setSubmissionStatus] = useState('');
  const [activityStarted, setActivityStarted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(240); // 4 minutes
  const [timerActive, setTimerActive] = useState(false);
  
  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState([]);
  
  // Unscramble state (replaces Wordle)
  const [unscrambleAttempts, setUnscrambleAttempts] = useState([]);
  const [currentUnscrambleGuess, setCurrentUnscrambleGuess] = useState('');
  const [scrambledWord, setScrambledWord] = useState('');
  const [unscrambleCompleted, setUnscrambleCompleted] = useState(false);
  
  const [completedActivities, setCompletedActivities] = useState(new Set());
  const [completionStatus, setCompletionStatus] = useState({});
  const [showQuizAnswers, setShowQuizAnswers] = useState(false);
  const [quizAnswersData, setQuizAnswersData] = useState(null);

  useEffect(() => {
    if (courseCode) {
      fetchActivities();
      fetchCompletedActivities();
    }
  }, [courseCode]);

  // Check completion status for each activity when list/user changes
  useEffect(() => {
    if (activities.length > 0 && user?.student_number) {
      checkAllCompletionStatus();
    }
  }, [activities, user?.student_number]);

  const checkAllCompletionStatus = async () => {
    const statusMap = {};
    for (const activity of activities) {
      try {
        const response = await axios.get(
          `http://localhost:5000/api/activities/${activity.activity_id}/completion-status/${user.student_number}`
        );
        statusMap[activity.activity_id] = response.data;
      } catch (error) {
        statusMap[activity.activity_id] = { completed: false };
      }
    }
    setCompletionStatus(statusMap);
  };

  useEffect(() => {
    let interval = null;
    if (timerActive && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            setTimerActive(false);
            handleTimeUp();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive, timeRemaining]);

  const fetchActivities = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/activities/course/${courseCode}`);
      setActivities(response.data.activities || []);
    } catch (error) {
      console.error('Error fetching activities:', error);
      setActivities([]);
    }
  };

  const fetchCompletedActivities = async () => {
    try {
      // This would need to be implemented in your backend
      const response = await axios.get(`http://localhost:5000/api/students/${user.student_number}/completed`);
      const completedIds = new Set(response.data.map(record => record.activity_id));
      setCompletedActivities(completedIds);
    } catch (error) {
      console.error('Error fetching completed activities:', error);
      // For now, assume no completed activities
      setCompletedActivities(new Set());
    }
  };

  const handleVerifyPassword = async () => {
    if (!selectedActivity || !password) {
      setSubmissionStatus('Please select an activity and enter the password');
      return;
    }

    // Check if activity is already completed (server truth)
    const status = completionStatus[selectedActivity.activity_id] || { completed: false };
    if (status.completed) {
      setSubmissionStatus('This activity has already been completed.');
      return;
    }

    // Verify password
    const activityPassword = selectedActivity.activity_type === 'quiz' 
      ? selectedActivity.quiz_random_password 
      : selectedActivity.random_password;

    if (password != activityPassword) {
      setSubmissionStatus('Incorrect password. Please try again.');
      return;
    }

    // Start the activity
    setActivityStarted(true);
    setTimerActive(true);
    setTimeRemaining(240);
    setSubmissionStatus('Activity started! You have 4 minutes to complete it.');
    
    // Initialize state for activity
    if (selectedActivity.activity_type === 'quiz') {
      setQuizAnswers(new Array(selectedActivity.questions?.length || 0).fill(''));
    } else if (selectedActivity.activity_type === 'game') {
      // Prepare scrambled word and reset attempts for 3-try unscramble
      const target = (selectedActivity.word || '').toLowerCase();
      const scrambled = target.split('').sort(() => Math.random() - 0.5).join('');
      setScrambledWord(scrambled);
      setUnscrambleAttempts([]);
      setUnscrambleCompleted(false);
      setCurrentUnscrambleGuess('');
    }
  };

  const handleTimeUp = () => {
    setTimerActive(false);
    setSubmissionStatus('Time is up! Submitting your current progress...');
    handleSubmitActivity();
  };

  const handleQuizAnswerChange = (questionIndex, answer) => {
    const newAnswers = [...quizAnswers];
    newAnswers[questionIndex] = answer;
    setQuizAnswers(newAnswers);
  };

  const handleUnscrambleGuess = () => {
    if (!selectedActivity || !selectedActivity.word) {
      setSubmissionStatus('Error: Target word not found');
      return;
    }
    if (!/^[a-zA-Z]+$/.test(currentUnscrambleGuess)) {
      setSubmissionStatus('Please use only letters');
      return;
    }
    const target = selectedActivity.word.toLowerCase();
    const guess = currentUnscrambleGuess.toLowerCase();
    const newAttempts = [...unscrambleAttempts, guess];
    setUnscrambleAttempts(newAttempts);
    setCurrentUnscrambleGuess('');

    if (guess === target) {
      setSubmissionStatus('🎉 Correct!');
      setUnscrambleCompleted(true);
      setTimerActive(false);
    } else if (newAttempts.length >= 3) {
      setSubmissionStatus(`❌ Out of attempts. The word was: ${target.toUpperCase()}`);
      setUnscrambleCompleted(true);
      setTimerActive(false);
    } else {
      setSubmissionStatus(`Incorrect. Attempts left: ${3 - newAttempts.length}`);
    }
  };

  const handleSubmitActivity = async () => {
    try {
      // Double-check completion before submitting
      const status = completionStatus[selectedActivity.activity_id] || { completed: false };
      if (status.completed) {
        setSubmissionStatus('This activity has already been completed.');
        return;
      }

      const submission = {
        student_number: user.student_number,
        activity_id: selectedActivity.activity_id
      };

      if (selectedActivity.activity_type === 'quiz') {
        submission.answers = quizAnswers;
      } else if (selectedActivity.activity_type === 'game') {
        submission.wordle_attempts = unscrambleAttempts; // reuse backend field
      }

      console.log('Submitting activity with data:', submission);

      const response = await axios.post(`http://localhost:5000/api/activities/${selectedActivity.activity_id}/submit`, submission);
      
      if (response.data.wordle_success !== undefined) {
        if (response.data.wordle_success) {
          setSubmissionStatus(`Congratulations! You solved the word in ${response.data.attempts_used} attempts!`);
        } else {
          setSubmissionStatus(`Game over! The correct word was: ${response.data.correct_word.toUpperCase()}`);
        }
      } else if (response.data.score !== undefined) {
        setSubmissionStatus(`Quiz submitted! Your score: ${response.data.score.toFixed(1)}%`);
        // Immediately load and show answers after submission
        try {
          const ans = await axios.get(`http://localhost:5000/api/activities/${selectedActivity.activity_id}/answers?student_number=${user.student_number}`);
          setQuizAnswersData(ans.data);
          setShowQuizAnswers(true);
        } catch (e) {
          // ignore
        }
      }
      
      // Add to completed activities
      setCompletedActivities(prev => {
        const newSet = new Set(prev);
        newSet.add(selectedActivity.activity_id);
        return newSet;
      });
      // Refresh server-side completion status
      await checkAllCompletionStatus();
      
      // Reset core state but keep answers panel available above in completed view
      resetActivity();
      
    } catch (error) {
      console.error('Error submitting activity:', error);
      const errorMessage = error.response?.data?.error || 'Failed to submit activity';
      setSubmissionStatus(`Error: ${errorMessage}`);
    }
  };

  const resetActivity = () => {
    setSelectedActivity(null);
    setPassword('');
    setSubmissionStatus('');
    setActivityStarted(false);
    setTimerActive(false);
    setTimeRemaining(240);
    setQuizAnswers([]);
    setUnscrambleAttempts([]);
    setScrambledWord('');
    setCurrentUnscrambleGuess('');
    setUnscrambleCompleted(false);
    setShowQuizAnswers(false);
    setQuizAnswersData(null);
  };

  const handleActivitySelect = (activity) => {
    // Allow viewing details, but prevent starting if already completed
    setSelectedActivity(activity);
    setSubmissionStatus('');
  };

  const handleViewQuizAnswers = async () => {
    if (!selectedActivity || selectedActivity.activity_type !== 'quiz') return;
    try {
      const response = await axios.get(`http://localhost:5000/api/activities/${selectedActivity.activity_id}/answers?student_number=${user.student_number}`);
      setQuizAnswersData(response.data);
      setShowQuizAnswers(true);
    } catch (error) {
      setSubmissionStatus('Error loading quiz answers. Make sure you have completed this quiz.');
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="student-tools-container">
      <div className="tools-header">
        <h2>🎯 Course Activities</h2>
        <p>Join activities for {courseCode}</p>
      </div>

      {!selectedActivity ? (
        <div className="activities-section">
          <h3>Available Activities</h3>
          
          {activities.length === 0 ? (
            <div className="no-data">
              <p>📝 No activities available yet.</p>
              <p>Check back later when your lecturer creates activities!</p>
            </div>
          ) : (
            <div className="activities-grid">
              {activities.map(activity => {
                const status = completionStatus[activity.activity_id] || { completed: completedActivities.has(activity.activity_id), score: undefined };
                const isCompleted = status.completed;
                const activityName = activity.activity_type === 'quiz' 
                  ? activity.quiz_name 
                  : activity.game_name;
                
                return (
                  <div 
                    key={activity.activity_id} 
                    className={`activity-card ${isCompleted ? 'completed' : ''}`}
                    onClick={() => !isCompleted && handleActivitySelect(activity)}
                    style={{ cursor: isCompleted ? 'not-allowed' : 'pointer' }}
                  >
                    <h4>{activityName}</h4>
                    <div className="activity-type">
                      {activity.activity_type === 'quiz' ? '📝 Quiz' : '🔤 Unscramble'}
                    </div>
                    {activity.activity_type === 'quiz' && (
                      <p>{activity.questions?.length || 0} questions</p>
                    )}
                    {activity.activity_type === 'game' && activity.word && (
                      <p>Unscramble the word</p>
                    )}
                    {isCompleted && (
                      <div className="completion-badge">
                        ✅ Completed{typeof status.score === 'number' ? ` (${status.score}%)` : ''}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="activity-details">
          <div className="activity-header">
            <h3>
              {selectedActivity.activity_type === 'quiz' 
                ? selectedActivity.quiz_name 
                : selectedActivity.game_name}
            </h3>
            <span className="activity-type-badge">
              {selectedActivity.activity_type === 'quiz' ? '📝 Quiz' : '🔤 Unscramble'}
            </span>
          </div>
          
          {(() => {
            const status = completionStatus[selectedActivity.activity_id] || { completed: false };
            if (status.completed) {
              return (
                <div className="activity-completed-message">
                  <div className="completion-icon">✅</div>
                  <h3>Activity Already Completed</h3>
                  <p>You have already completed this activity.</p>
                  <div className="completion-details">
                    {typeof status.score === 'number' && <p><strong>Score:</strong> {status.score}%</p>}
                    {status.completed_at && <p><strong>Completed:</strong> {new Date(status.completed_at).toLocaleString()}</p>}
                  </div>
                  {selectedActivity.activity_type === 'quiz' && (
                    <button onClick={handleViewQuizAnswers} className="btn-secondary">
                      {showQuizAnswers ? 'Hide Answers' : 'View Answers'}
                    </button>
                  )}
                  {showQuizAnswers && quizAnswersData && (
                    <div className="quiz-answers-content" style={{ marginTop: 16 }}>
                      <div className="quiz-summary" style={{ backgroundColor: '#f8f9fa', padding: '12px', borderRadius: 8, border: '1px solid #dee2e6' }}>
                        <h5>Quiz Summary</h5>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
                          <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: 20, fontWeight: 'bold', color: '#007bff' }}>{quizAnswersData.correct_answers}</div>
                            <div style={{ fontSize: 12, color: '#666' }}>Correct</div>
                          </div>
                          <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: 20, fontWeight: 'bold', color: '#28a745' }}>{quizAnswersData.total_questions}</div>
                            <div style={{ fontSize: 12, color: '#666' }}>Total Questions</div>
                          </div>
                          <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: 20, fontWeight: 'bold', color: '#ffc107' }}>{quizAnswersData.score_percentage}%</div>
                            <div style={{ fontSize: 12, color: '#666' }}>Score</div>
                          </div>
                        </div>
                      </div>
                      <div className="questions-answers">
                        <h5>Question-by-Question Review</h5>
                        {quizAnswersData.questions.map((q, index) => (
                          <div key={index} className="question-answer" style={{ backgroundColor: q.is_correct ? '#d4edda' : '#f8d7da', border: `1px solid ${q.is_correct ? '#c3e6cb' : '#f5c6cb'}`, borderRadius: 8, padding: 12, marginBottom: 12 }}>
                            <div style={{ marginBottom: 8 }}>
                              <strong style={{ color: '#495057' }}>Question {q.question_number}: {q.question_text}</strong>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                              <div>
                                <strong style={{ color: '#28a745' }}>✅ Correct Answer:</strong>
                                <p style={{ margin: '4px 0', padding: 8, backgroundColor: 'white', borderRadius: 4 }}>{q.correct_answer}</p>
                              </div>
                              <div>
                                <strong style={{ color: q.is_correct ? '#28a745' : '#dc3545' }}>{q.is_correct ? '✅' : '❌'} Your Answer:</strong>
                                <p style={{ margin: '4px 0', padding: 8, backgroundColor: 'white', borderRadius: 4 }}>{q.student_answer || 'No answer provided'}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <button onClick={resetActivity} className="btn-secondary" style={{ marginTop: 12 }}>
                    ← Back to Activities
                  </button>
                </div>
              );
            }
            return null;
          })()}

          {!activityStarted && !(completionStatus[selectedActivity.activity_id]?.completed) ? (
            <div className="password-section">
              <div className="form-group">
                <label htmlFor="password">Enter Activity Password:</label>
                <input
                  type="text"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password from your lecturer"
                />
              </div>
              <div className="form-actions">
                <button onClick={handleVerifyPassword} className="btn-primary">
                  🚀 Start Activity
                </button>
                <button onClick={resetActivity} className="btn-secondary">
                  ← Back to Activities
                </button>
              </div>
            </div>
          ) : (
            <div className="activity-content">
              <div className="timer-section">
                <h4>⏱️ Time Remaining: {formatTime(timeRemaining)}</h4>
                {timerActive && (
                  <div className="timer-bar">
                    <div 
                      className="timer-progress" 
                      style={{width: `${(timeRemaining / 240) * 100}%`}}
                    ></div>
                  </div>
                )}
              </div>

              {selectedActivity.activity_type === 'quiz' && (
                <div className="quiz-section">
                  <h4>Quiz Questions</h4>
                  {selectedActivity.questions?.map((question, index) => (
                    <div key={index} className="question">
                      <p className="question-text">
                        <strong>{index + 1}. {question.quest_text}</strong>
                      </p>
                      {question.options ? (
                        question.options.map((option, optIndex) => (
                          <label key={optIndex} className="option">
                            <input
                              type="radio"
                              name={`question-${index}`}
                              value={option}
                              checked={quizAnswers[index] === option}
                              onChange={() => handleQuizAnswerChange(index, option)}
                            />
                            {option}
                          </label>
                        ))
                      ) : (
                        <input
                          type="text"
                          value={quizAnswers[index] || ''}
                          onChange={(e) => handleQuizAnswerChange(index, e.target.value)}
                          placeholder="Enter your answer"
                          className="text-answer"
                        />
                      )}
                    </div>
                  ))}
                  <button 
                    onClick={handleSubmitActivity} 
                    className="btn-primary submit-btn"
                    disabled={timeRemaining === 0}
                  >
                    📝 Submit Quiz
                  </button>
                </div>
              )}

              {selectedActivity.activity_type === 'game' && selectedActivity.word && (
                <div className="wordle-section">
                  <h4>🔤 Unscramble the Word (3 attempts)</h4>
                  <div className="wordle-info">
                    <p><strong>Scrambled:</strong> <code style={{ fontSize: 18 }}>{scrambledWord.toUpperCase()}</code></p>
                    <p><strong>Attempts:</strong> {unscrambleAttempts.length}/3</p>
                  </div>
                  {!unscrambleCompleted && unscrambleAttempts.length < 3 && (
                    <div className="wordle-input">
                      <input
                        type="text"
                        value={currentUnscrambleGuess}
                        onChange={(e) => setCurrentUnscrambleGuess(e.target.value.slice(0, selectedActivity.word.length))}
                        placeholder={`Enter the word (${selectedActivity.word.length} letters)`}
                        maxLength={selectedActivity.word.length}
                        onKeyPress={(e) => e.key === 'Enter' && handleUnscrambleGuess()}
                        style={{ textTransform: 'uppercase' }}
                      />
                      <button 
                        onClick={handleUnscrambleGuess} 
                        className="btn-primary"
                        disabled={currentUnscrambleGuess.length !== selectedActivity.word.length}
                      >
                        🎯 Guess
                      </button>
                    </div>
                  )}
                  <button 
                    onClick={handleSubmitActivity} 
                    className="btn-primary submit-btn"
                    disabled={timeRemaining === 0 && !unscrambleCompleted}
                  >
                    ✅ Submit
                  </button>
                </div>
              )}
            </div>
          )}
          
          {submissionStatus && (
            <div className={`submission-status ${submissionStatus.includes('Error') ? 'error' : 'success'}`}>
              {submissionStatus}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default StudentTools;