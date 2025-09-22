import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import CompletedActivities from './CompletedActivities';
import './StudentTools.css';


function StudentTools({ courseCode, onActivitiesChange }) {
  const { user } = useAuth();
  
  // Helper function to format date as dd/mm/yyyy
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Helper function to check if activity is closed (only after midnight of the activity date)
  const isActivityClosed = (dateString) => {
    if (!dateString) return false;
    
    const activityDate = new Date(dateString);
    const today = new Date();
    
    // Set both dates to midnight for accurate comparison
    const activityMidnight = new Date(activityDate.getFullYear(), activityDate.getMonth(), activityDate.getDate());
    const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    
    // Activity is closed only if today is after the activity date
    return todayMidnight > activityMidnight;
  };

  
  const [activities, setActivities] = useState([]);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [password, setPassword] = useState('');
  const [submissionStatus, setSubmissionStatus] = useState('');
  const [activityStarted, setActivityStarted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(240); // 4 minutes
  const [timerActive, setTimerActive] = useState(false);
  
  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState([]);
  
  // Unscramble state (replaces Jumble)
  const [unscrambleAttempts, setUnscrambleAttempts] = useState([]);
  const [currentUnscrambleGuess, setCurrentUnscrambleGuess] = useState('');
  const [scrambledWord, setScrambledWord] = useState('');
  const [unscrambleCompleted, setUnscrambleCompleted] = useState(false);
  
  const [completedActivities, setCompletedActivities] = useState(new Set());
  const [completionStatus, setCompletionStatus] = useState({});
  const [showQuizAnswers, setShowQuizAnswers] = useState(false);
  const [quizAnswersData, setQuizAnswersData] = useState(null);
  const [showAnswersModal, setShowAnswersModal] = useState(false);
  const [showCompleted, setShowCompleted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (courseCode) {
      fetchActivities();
      fetchCompletedActivities();
    }
  }, [courseCode]);

  // Check for closed activities every minute
  useEffect(() => {
    const interval = setInterval(() => {
      if (courseCode) {
        fetchActivities(); // This will update the closed status
      }
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [courseCode]);

  // Check completion status for each activity when list/user changes
  useEffect(() => {
    if (activities && activities.length > 0 && user?.student_number) {
      checkAllCompletionStatus();
    }
  }, [activities, user?.student_number]);

  const checkAllCompletionStatus = async () => {
    const statusMap = {};
    for (const activity of (activities || [])) {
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
      const activities = response.data.activities || [];
      
      // Filter out null/undefined activities and ensure they have required properties
      const validActivities = activities.filter(activity => 
        activity && 
        activity.activity_id && 
        activity.activity_type &&
        (activity.quiz_name || activity.game_name)
      );
      
      // Sort activities by date (most recent first)
      const sortedActivities = validActivities.sort((a, b) => {
        const dateA = a.date_of_activity ? new Date(a.date_of_activity) : new Date(0);
        const dateB = b.date_of_activity ? new Date(b.date_of_activity) : new Date(0);
        
        // Handle invalid dates
        if (isNaN(dateA.getTime()) && isNaN(dateB.getTime())) return 0;
        if (isNaN(dateA.getTime())) return 1; // Put invalid dates at the end
        if (isNaN(dateB.getTime())) return -1;
        
        return dateB - dateA; // Most recent first
      });
      
      setActivities(sortedActivities || []);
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

      // Set submitting state to disable button
      setIsSubmitting(true);

      const submission = {
        student_number: user.student_number,
        activity_id: selectedActivity.activity_id
      };

      if (selectedActivity.activity_type === 'quiz') {
        submission.answers = quizAnswers;
      } else if (selectedActivity.activity_type === 'game') {
        submission.jumble_attempts = unscrambleAttempts; // reuse backend field
      }

      console.log('Submitting activity with data:', submission);

      const response = await axios.post(`http://localhost:5000/api/activities/${selectedActivity.activity_id}/submit`, submission);
      
      if (response.data.jumble_success !== undefined) {
        if (response.data.jumble_success) {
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
      
      // Notify parent component to refresh activities data
      if (onActivitiesChange) {
        onActivitiesChange();
      }
      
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
    setIsSubmitting(false);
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
      setShowAnswersModal(true);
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
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', marginTop: '15px' }}>
          <button 
            className={`action-btn ${!showCompleted ? 'active' : ''}`}
            onClick={() => {
              setShowCompleted(false);
              setSelectedActivity(null);
            }}
            style={{
              backgroundColor: !showCompleted ? '#ffffff' : 'rgba(255,255,255,0.2)',
              color: !showCompleted ? '#74cc00' : '#ffffff',
              border: '2px solid #ffffff',
              padding: '12px 24px',
              borderRadius: '8px',
              fontWeight: !showCompleted ? 'bold' : 'normal',
              cursor: 'pointer',
              fontSize: '16px',
              transition: 'all 0.3s ease'
            }}
          >
            📚 Available Activities
          </button>
          <button 
            className={`action-btn ${showCompleted ? 'active' : ''}`}
            onClick={() => {
              setShowCompleted(true);
              setSelectedActivity(null);
            }}
            style={{
              backgroundColor: showCompleted ? '#ffffff' : 'rgba(255,255,255,0.2)',
              color: showCompleted ? '#74cc00' : '#ffffff',
              border: '2px solid #ffffff',
              padding: '12px 24px',
              borderRadius: '8px',
              fontWeight: showCompleted ? 'bold' : 'normal',
              cursor: 'pointer',
              fontSize: '16px',
              transition: 'all 0.3s ease'
            }}
          >
            📜 Past & Completed Activities
          </button>
        </div>
      </div>

      {!showCompleted && !selectedActivity ? (
        <div className="activities-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3>Available Activities</h3>
            <button 
              onClick={async () => {
                console.log('Refresh button clicked');
                await fetchActivities();
                await fetchCompletedActivities();
                console.log('Refresh completed');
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
          
          {activities.length === 0 ? (
            <div className="no-data">
              <p>📝 No activities available yet.</p>
              <p>Check back later when your lecturer creates activities!</p>
            </div>
          ) : (
            <div className="activities-grid">
              {(() => {
                if (!activities || !Array.isArray(activities)) {
                  return <div className="no-data"><p>Loading activities...</p></div>;
                }
                
                const availableActivities = activities.filter(activity => {
                  if (!activity || typeof activity !== 'object') return false;
                  if (!activity.activity_id || !activity.activity_type) return false;
                  
                  const status = completionStatus[activity.activity_id] || { completed: completedActivities.has(activity.activity_id) };
                  const isCompleted = status.completed;
                  const isClosed = isActivityClosed(activity.date_of_activity);
                  
                  return !isCompleted && !isClosed;
                });
                
                if (availableActivities.length === 0) {
                  return <div className="no-data"><p>📝 No available activities.</p></div>;
                }
                
                return availableActivities.map(activity => {
                const status = completionStatus[activity.activity_id] || { completed: completedActivities.has(activity.activity_id), score: undefined };
                const isCompleted = status.completed;
                const activityName = activity.activity_type === 'quiz' 
                  ? activity.quiz_name 
                  : activity.game_name;
                
                // Check if activity is closed (after midnight of the activity date)
                const isClosed = isActivityClosed(activity.date_of_activity);
                
                return (
                  <div 
                    key={activity.activity_id} 
                    className={`activity-card ${isCompleted ? 'completed' : isClosed ? 'closed' : 'open'}`}
                    onClick={() => !isCompleted && !isClosed && handleActivitySelect(activity)}
                    style={{ cursor: (isCompleted || isClosed) ? 'not-allowed' : 'pointer' }}
                  >
                    <h4>{activityName}</h4>
                    <div className="activity-type">
                      {activity.activity_type === 'quiz' ? '📝 Quiz' : '🔤 Unscramble'}
                    </div>
                    <div className="activity-date">
                      📅 {formatDate(activity.date_of_activity)}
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
                    {!isCompleted && isClosed && (
                      <div className="closed-badge" style={{ 
                        backgroundColor: '#dc3545', 
                        color: 'white', 
                        padding: '4px 8px', 
                        borderRadius: '4px', 
                        fontSize: '12px',
                        marginTop: '8px',
                        textAlign: 'center'
                      }}>
                        🔒 Closed
                      </div>
                    )}
                    {!isCompleted && !isClosed && (
                      <div className="open-badge" style={{ 
                        backgroundColor: '#28a745', 
                        color: 'white', 
                        padding: '4px 8px', 
                        borderRadius: '4px', 
                        fontSize: '12px',
                        marginTop: '8px',
                        textAlign: 'center'
                      }}>
                        🟢 Open
                      </div>
                    )}
                  </div>
                );
                });
              })()}
            </div>
          )}
        </div>
      ) : !showCompleted ? (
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
                    {status.completed_at && <p><strong>Completed:</strong> {formatDate(status.completed_at)}</p>}
                  </div>
                  {selectedActivity.activity_type === 'quiz' && (
                    <button onClick={handleViewQuizAnswers} className="btn-primary">
                      📋 View Answers
                    </button>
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
                      {question.quest_type === 'multiple_choice' ? (
                        (() => {
                          console.log('Multiple choice question:', question);
                          console.log('Options:', question.options);
                          console.log('Options length:', question.options?.length);
                          
                          // Ensure we always have options - generate fallback if needed
                          let options = question.options;
                          
                          // Check if we're getting the raw format instead of parsed options
                          if (!options || options.length === 0) {
                            console.log('No options from backend, checking raw format');
                            
                            // Check if correct_answer contains the raw format
                            const correctAnswer = question.correct_answer || '';
                            if (correctAnswer.includes('|') && correctAnswer.includes('[')) {
                              console.log('Found raw format in correct_answer, parsing manually');
                              try {
                                const parts = correctAnswer.split('|', 1);
                                const optionsJson = correctAnswer.substring(parts[0].length + 1);
                                options = JSON.parse(optionsJson);
                                console.log('Manually parsed options:', options);
                              } catch (e) {
                                console.log('Failed to parse raw format, generating fallback');
                                options = ['A', 'B', 'C', 'D'];
                              }
                            } else {
                              console.log('No raw format found, generating fallback');
                              if (correctAnswer === 'True' || correctAnswer === 'False') {
                                options = ['True', 'False'];
                              } else if (correctAnswer === 'Yes' || correctAnswer === 'No') {
                                options = ['Yes', 'No'];
                              } else if (correctAnswer && !isNaN(correctAnswer)) {
                                const num = parseInt(correctAnswer);
                                options = [num.toString(), (num + 1).toString(), (num - 1).toString(), '0'];
                              } else if (correctAnswer) {
                                options = [correctAnswer, 'A', 'B', 'C'];
                              } else {
                                options = ['A', 'B', 'C', 'D'];
                              }
                            }
                            console.log('Final options:', options);
                          }
                          
                          return options.map((option, optIndex) => (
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
                          ));
                        })()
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
                    disabled={timeRemaining === 0 || isSubmitting}
                  >
                    {isSubmitting ? '⏳ Submitting...' : '📝 Submit Quiz'}
                  </button>
                </div>
              )}

              {selectedActivity.activity_type === 'game' && selectedActivity.word && (
                <div className="jumble-section">
                  <h4>🔤 Unscramble the Word (3 attempts)</h4>
                  <div className="jumble-info">
                    <p><strong>Scrambled:</strong> <code style={{ fontSize: 18 }}>{scrambledWord.toUpperCase()}</code></p>
                    <p><strong>Attempts:</strong> {unscrambleAttempts.length}/3</p>
                  </div>
                  {!unscrambleCompleted && unscrambleAttempts.length < 3 && (
                    <div className="jumble-input">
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
                    disabled={(timeRemaining === 0 && !unscrambleCompleted) || isSubmitting}
                  >
                    {isSubmitting ? '⏳ Submitting...' : '✅ Submit'}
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
      ) : null}

      {showCompleted && (
        <CompletedActivities 
          studentNumber={user?.student_number} 
          courseCode={courseCode} 
        />
      )}


      {/* Quiz Answers Modal */}
      {showAnswersModal && quizAnswersData && (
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

            <div className="quiz-summary" style={{ backgroundColor: '#f8f9fa', padding: '16px', borderRadius: 8, border: '1px solid #dee2e6', marginBottom: '20px' }}>
              <h5 style={{ margin: '0 0 12px 0', color: '#495057' }}>Quiz Summary</h5>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 24, fontWeight: 'bold', color: '#007bff' }}>{quizAnswersData.correct_answers}</div>
                  <div style={{ fontSize: 14, color: '#666' }}>Correct</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 24, fontWeight: 'bold', color: '#28a745' }}>{quizAnswersData.total_questions}</div>
                  <div style={{ fontSize: 14, color: '#666' }}>Total Questions</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 24, fontWeight: 'bold', color: '#ffc107' }}>{quizAnswersData.score_percentage}%</div>
                  <div style={{ fontSize: 14, color: '#666' }}>Score</div>
                </div>
              </div>
            </div>

            <div className="questions-answers">
              <h5 style={{ margin: '0 0 16px 0', color: '#495057' }}>Question-by-Question Review</h5>
              {quizAnswersData.questions.map((q, index) => (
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
                </div>
              ))}
            </div>

            <div style={{ textAlign: 'center', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid #e9ecef' }}>
              <button
                onClick={() => setShowAnswersModal(false)}
                style={{
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  padding: '10px 24px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '16px'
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

export default StudentTools;