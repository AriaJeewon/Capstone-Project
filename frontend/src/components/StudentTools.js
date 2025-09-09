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
  
  // Scrambled Word state
  const [scrambledWordAttempts, setScrambledWordAttempts] = useState([]);
  const [currentScrambledGuess, setCurrentScrambledGuess] = useState('');
  const [scrambledWordCompleted, setScrambledWordCompleted] = useState(false);
  const [scrambledLetters, setScrambledLetters] = useState('');
  const [showQuizAnswers, setShowQuizAnswers] = useState(false);
  const [quizAnswersData, setQuizAnswersData] = useState(null);
  
  const [completedActivities, setCompletedActivities] = useState(new Set());
  const [completionStatus, setCompletionStatus] = useState({});

  useEffect(() => {
    if (courseCode) {
      fetchActivities();
      fetchCompletedActivities();
    }
  }, [courseCode]);

  // Check completion status for each activity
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
        console.error(`Error checking completion status for activity ${activity.activity_id}:`, error);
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

    // Check if activity is already completed using the new completion status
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
    
    // Initialize answers array for quiz
    if (selectedActivity.activity_type === 'quiz') {
      setQuizAnswers(new Array(selectedActivity.questions?.length || 0).fill(''));
    } else if (selectedActivity.activity_type === 'game') {
      // Initialize scrambled word game
      const word = selectedActivity.word;
      setScrambledLetters(scrambleWord(word));
      setScrambledWordAttempts([]);
      setScrambledWordCompleted(false);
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

  const scrambleWord = (word) => {
    const letters = word.toLowerCase().split('');
    for (let i = letters.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [letters[i], letters[j]] = [letters[j], letters[i]];
    }
    return letters.join('').toUpperCase();
  };

  const handleScrambledWordGuess = () => {
    if (!selectedActivity || !selectedActivity.word) {
      setSubmissionStatus('Error: Scrambled word not found');
      return;
    }

    const maxAttempts = 5;
    
    if (currentScrambledGuess.length !== selectedActivity.word.length) {
      setSubmissionStatus(`Please enter a ${selectedActivity.word.length}-letter word`);
      return;
    }

    if (!/^[a-zA-Z]+$/.test(currentScrambledGuess)) {
      setSubmissionStatus('Please use only letters');
      return;
    }

    const newAttempts = [...scrambledWordAttempts, currentScrambledGuess.toLowerCase()];
    setScrambledWordAttempts(newAttempts);
    
    setCurrentScrambledGuess('');
    
    // Check if they got the correct answer
    if (currentScrambledGuess.toLowerCase() === selectedActivity.word.toLowerCase()) {
      setSubmissionStatus('Congratulations! You unscrambled the word!');
      setScrambledWordCompleted(true);
      setTimerActive(false);
    } else if (newAttempts.length >= maxAttempts) {
      setSubmissionStatus(`Game over! The word was: ${selectedActivity.word.toUpperCase()}`);
      setScrambledWordCompleted(true);
      setTimerActive(false);
    } else {
      setSubmissionStatus(`Incorrect! Try again. Attempts remaining: ${maxAttempts - newAttempts.length}`);
    }
  };

  const handleSubmitActivity = async () => {
    try {
      // Double-check if activity is already completed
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
        submission.scrambled_word_attempts = scrambledWordAttempts;
      }

      console.log('Submitting activity with data:', submission);

      const response = await axios.post(`http://localhost:5000/api/activities/${selectedActivity.activity_id}/submit`, submission);
      
      if (response.data.scrambled_word_success !== undefined) {
        if (response.data.scrambled_word_success) {
          setSubmissionStatus(`Congratulations! You solved the scrambled word in ${response.data.attempts_used} attempts!`);
        } else {
          setSubmissionStatus(`Game over! The correct word was: ${response.data.correct_word.toUpperCase()}`);
        }
      } else if (response.data.score !== undefined) {
        setSubmissionStatus(`Quiz submitted! Your score: ${response.data.score.toFixed(1)}%`);
      }
      
      // Add to completed activities
      setCompletedActivities(prev => {
        const newSet = new Set(prev);
        newSet.add(selectedActivity.activity_id);
        return newSet;
      });
      
      // Refresh completion status for this activity
      await checkAllCompletionStatus();
      
      // Reset activity state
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
    setScrambledWordAttempts([]);
    setCurrentScrambledGuess('');
    setScrambledWordCompleted(false);
    setScrambledLetters('');
    setShowQuizAnswers(false);
    setQuizAnswersData(null);
  };

  const handleViewQuizAnswers = async () => {
    if (!selectedActivity || selectedActivity.activity_type !== 'quiz') return;
    
    try {
      const response = await axios.get(`http://localhost:5000/api/activities/${selectedActivity.activity_id}/answers?student_number=${user.student_number}`);
      setQuizAnswersData(response.data);
      setShowQuizAnswers(true);
    } catch (error) {
      console.error('Error fetching quiz answers:', error);
      alert('Error loading quiz answers. Make sure you have completed this quiz.');
    }
  };

  const handleActivitySelect = (activity) => {
    if (completedActivities.has(activity.activity_id)) {
      setSubmissionStatus('This activity has already been completed.');
      return;
    }
    setSelectedActivity(activity);
    setSubmissionStatus('');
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
                const status = completionStatus[activity.activity_id] || { completed: false };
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
                      {activity.activity_type === 'quiz' ? '📝 Quiz' : '🎮 Scrambled Word'}
                    </div>
                    {activity.activity_type === 'quiz' && (
                      <p>{activity.questions?.length || 0} questions</p>
                    )}
                    {activity.activity_type === 'game' && activity.word && (
                      <p>{activity.word.length} letter word</p>
                    )}
                    {isCompleted && (
                      <div className="completion-badge">
                        ✅ Completed ({status.score}%)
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
              {selectedActivity.activity_type === 'quiz' ? '📝 Quiz' : '🎮 Scrambled Word'}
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
                    <p><strong>Score:</strong> {status.score}%</p>
                    <p><strong>Completed:</strong> {new Date(status.completed_at).toLocaleString()}</p>
                  </div>
                  <button onClick={resetActivity} className="btn-secondary">
                    ← Back to Activities
                  </button>
                </div>
              );
            }
          })()}
          
          {(() => {
            const status = completionStatus[selectedActivity.activity_id] || { completed: false };
            if (!status.completed && !activityStarted) {
              return (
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
              );
            }
          })()}
          
          {(() => {
            const status = completionStatus[selectedActivity.activity_id] || { completed: false };
            if (!status.completed && activityStarted) {
              return (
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

              {/* Quiz Answers Section - Show after completion */}
              {selectedActivity.activity_type === 'quiz' && completedActivities.has(selectedActivity.activity_id) && (
                <div className="quiz-answers-section">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                    <h4>📋 Quiz Results & Answers</h4>
                    <button 
                      onClick={handleViewQuizAnswers}
                      className="btn-secondary"
                      style={{ padding: '8px 16px' }}
                    >
                      {showQuizAnswers ? '🔼 Hide Answers' : '🔽 View Answers'}
                    </button>
                  </div>
                  
                  {showQuizAnswers && quizAnswersData && (
                    <div className="quiz-answers-content">
                      <div className="quiz-summary" style={{ 
                        backgroundColor: '#f8f9fa', 
                        padding: '15px', 
                        borderRadius: '8px', 
                        marginBottom: '20px',
                        border: '1px solid #dee2e6'
                      }}>
                        <h5>Quiz Summary</h5>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px' }}>
                          <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#007bff' }}>
                              {quizAnswersData.correct_answers}
                            </div>
                            <div style={{ fontSize: '14px', color: '#666' }}>Correct</div>
                          </div>
                          <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#28a745' }}>
                              {quizAnswersData.total_questions}
                            </div>
                            <div style={{ fontSize: '14px', color: '#666' }}>Total Questions</div>
                          </div>
                          <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ffc107' }}>
                              {quizAnswersData.score_percentage}%
                            </div>
                            <div style={{ fontSize: '14px', color: '#666' }}>Score</div>
                          </div>
                        </div>
                      </div>

                      <div className="questions-answers">
                        <h5>Question-by-Question Review</h5>
                        {quizAnswersData.questions.map((q, index) => (
                          <div key={index} className="question-answer" style={{
                            backgroundColor: q.is_correct ? '#d4edda' : '#f8d7da',
                            border: `1px solid ${q.is_correct ? '#c3e6cb' : '#f5c6cb'}`,
                            borderRadius: '8px',
                            padding: '15px',
                            marginBottom: '15px'
                          }}>
                            <div style={{ marginBottom: '10px' }}>
                              <strong style={{ color: '#495057' }}>
                                Question {q.question_number}: {q.question_text}
                              </strong>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                              <div>
                                <strong style={{ color: '#28a745' }}>✅ Correct Answer:</strong>
                                <p style={{ margin: '5px 0', padding: '8px', backgroundColor: 'white', borderRadius: '4px' }}>
                                  {q.correct_answer}
                                </p>
                              </div>
                              <div>
                                <strong style={{ color: q.is_correct ? '#28a745' : '#dc3545' }}>
                                  {q.is_correct ? '✅' : '❌'} Your Answer:
                                </strong>
                                <p style={{ margin: '5px 0', padding: '8px', backgroundColor: 'white', borderRadius: '4px' }}>
                                  {q.student_answer || 'No answer provided'}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {selectedActivity.activity_type === 'game' && selectedActivity.word && (
                <div className="scrambled-word-section">
                  <h4>🎮 Scrambled Word Game</h4>
                  <div className="scrambled-word-info">
                    <p><strong>Word Length:</strong> {selectedActivity.word.length} letters</p>
                    <p><strong>Guesses Allowed:</strong> 5 attempts</p>
                    <p><strong>Current Attempts:</strong> {scrambledWordAttempts.length}/5</p>
                  </div>
                  
                  <div className="scrambled-letters-display">
                    <h5>Unscramble these letters:</h5>
                    <div className="scrambled-letters">
                      {scrambledLetters.split('').map((letter, index) => (
                        <span key={index} className="scrambled-letter">
                          {letter}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="attempts-display">
                    <h5>Your attempts:</h5>
                    {scrambledWordAttempts.length > 0 ? (
                      <div className="attempts-list">
                        {scrambledWordAttempts.map((attempt, index) => (
                          <div key={index} className="attempt-item">
                            <span className="attempt-number">{index + 1}.</span>
                            <span className="attempt-word">{attempt.toUpperCase()}</span>
                            <span className="attempt-status">
                              {attempt.toLowerCase() === selectedActivity.word.toLowerCase() ? '✅' : '❌'}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="no-attempts">No attempts yet</p>
                    )}
                  </div>
                  
                  {!scrambledWordCompleted && scrambledWordAttempts.length < 5 && (
                    <div className="scrambled-word-input">
                      <input
                        type="text"
                        value={currentScrambledGuess}
                        onChange={(e) => setCurrentScrambledGuess(e.target.value.slice(0, selectedActivity.word.length).toLowerCase())}
                        placeholder={`Enter ${selectedActivity.word.length}-letter word`}
                        maxLength={selectedActivity.word.length}
                        onKeyPress={(e) => e.key === 'Enter' && handleScrambledWordGuess()}
                        style={{ textTransform: 'uppercase' }}
                      />
                      <button 
                        onClick={handleScrambledWordGuess} 
                        className="btn-primary"
                        disabled={currentScrambledGuess.length !== selectedActivity.word.length}
                      >
                        🎯 Guess
                      </button>
                    </div>
                  )}
                  
                  <div className="game-instructions">
                    <h5>How to play:</h5>
                    <ul>
                      <li>Use the scrambled letters above to form a word</li>
                      <li>You have 5 attempts to guess the correct word</li>
                      <li>Type your guess and click "Guess" or press Enter</li>
                      <li>Good luck!</li>
                    </ul>
                  </div>
                  
                  <button 
                    onClick={handleSubmitActivity} 
                    className="btn-primary submit-btn"
                    disabled={timeRemaining === 0 && !scrambledWordCompleted}
                  >
                    🎮 Submit Scrambled Word
                  </button>
                </div>
              )}
            </div>
              );
            }
          })()}
          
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