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
  
  // Wordle state
  const [wordleAttempts, setWordleAttempts] = useState([]);
  const [currentWordleGuess, setCurrentWordleGuess] = useState('');
  const [wordleFeedback, setWordleFeedback] = useState([]);
  const [wordleCompleted, setWordleCompleted] = useState(false);
  
  const [completedActivities, setCompletedActivities] = useState(new Set());

  useEffect(() => {
    if (courseCode) {
      fetchActivities();
      fetchCompletedActivities();
    }
  }, [courseCode]);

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

    // Check if activity is already completed
    if (completedActivities.has(selectedActivity.activity_id)) {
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

  const handleWordleGuess = () => {
    if (!selectedActivity || !selectedActivity.word) {
      setSubmissionStatus('Error: Wordle word not found');
      return;
    }

    const wordLength = selectedActivity.word.length;
    const maxAttempts = wordLength;
    
    if (currentWordleGuess.length !== wordLength) {
      setSubmissionStatus(`Please enter a ${wordLength}-letter word`);
      return;
    }

    if (!/^[a-zA-Z]+$/.test(currentWordleGuess)) {
      setSubmissionStatus('Please use only letters');
      return;
    }

    const newAttempts = [...wordleAttempts, currentWordleGuess.toLowerCase()];
    setWordleAttempts(newAttempts);
    
    const feedback = calculateWordleFeedback(currentWordleGuess.toLowerCase(), selectedActivity.word);
    setWordleFeedback([...wordleFeedback, feedback]);
    
    setCurrentWordleGuess('');
    
    // Check if they got the correct answer
    if (currentWordleGuess.toLowerCase() === selectedActivity.word.toLowerCase()) {
      setSubmissionStatus('Congratulations! You found the word!');
      setWordleCompleted(true);
      setTimerActive(false);
    } else if (newAttempts.length >= maxAttempts) {
      setSubmissionStatus(`Game over! The word was: ${selectedActivity.word.toUpperCase()}`);
      setWordleCompleted(true);
      setTimerActive(false);
    }
  };

  const calculateWordleFeedback = (guess, targetWord) => {
    const feedback = [];
    const target = targetWord.toLowerCase();
    const wordLength = target.length;
    
    for (let i = 0; i < wordLength; i++) {
      if (guess[i] === target[i]) {
        feedback.push('correct');
      } else if (target.includes(guess[i])) {
        feedback.push('present');
      } else {
        feedback.push('absent');
      }
    }
    
    return feedback;
  };

  const handleSubmitActivity = async () => {
    try {
      const submission = {
        student_number: user.student_number,
        activity_id: selectedActivity.activity_id
      };

      if (selectedActivity.activity_type === 'quiz') {
        submission.answers = quizAnswers;
      } else if (selectedActivity.activity_type === 'game') {
        submission.wordle_attempts = wordleAttempts;
      }

      console.log('Submitting activity with data:', submission);

      const response = await axios.post(`http://localhost:5000/api/activities/${selectedActivity.activity_id}/submit`, submission);
      
      if (response.data.wordle_success !== undefined) {
        if (response.data.wordle_success) {
          setSubmissionStatus(`Congratulations! You solved the Wordle in ${response.data.attempts_used} attempts!`);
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
    setWordleAttempts([]);
    setWordleFeedback([]);
    setCurrentWordleGuess('');
    setWordleCompleted(false);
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
                const isCompleted = completedActivities.has(activity.activity_id);
                const activityName = activity.activity_type === 'quiz' 
                  ? activity.quiz_name 
                  : activity.game_name;
                
                return (
                  <div 
                    key={activity.activity_id} 
                    className={`activity-card ${isCompleted ? 'completed' : ''}`}
                    onClick={() => handleActivitySelect(activity)}
                    style={{ cursor: isCompleted ? 'not-allowed' : 'pointer' }}
                  >
                    <h4>{activityName}</h4>
                    <div className="activity-type">
                      {activity.activity_type === 'quiz' ? '📝 Quiz' : '🎮 Wordle'}
                    </div>
                    {activity.activity_type === 'quiz' && (
                      <p>{activity.questions?.length || 0} questions</p>
                    )}
                    {activity.activity_type === 'game' && activity.word && (
                      <p>{activity.word.length} letter word</p>
                    )}
                    {isCompleted && (
                      <div className="completion-badge">
                        ✅ Completed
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
              {selectedActivity.activity_type === 'quiz' ? '📝 Quiz' : '🎮 Wordle'}
            </span>
          </div>
          
          {!activityStarted ? (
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
                  <h4>🎮 Wordle Game</h4>
                  <div className="wordle-info">
                    <p><strong>Word Length:</strong> {selectedActivity.word.length} letters</p>
                    <p><strong>Guesses Allowed:</strong> {selectedActivity.word.length} attempts</p>
                    <p><strong>Current Attempts:</strong> {wordleAttempts.length}/{selectedActivity.word.length}</p>
                  </div>
                  
                  <div className="wordle-grid">
                    {wordleAttempts.map((attempt, attemptIndex) => (
                      <div key={attemptIndex} className="wordle-row">
                        {attempt.split('').map((letter, letterIndex) => (
                          <div 
                            key={letterIndex} 
                            className={`wordle-cell ${wordleFeedback[attemptIndex]?.[letterIndex] || ''}`}
                          >
                            {letter.toUpperCase()}
                          </div>
                        ))}
                      </div>
                    ))}
                    
                    {!wordleCompleted && wordleAttempts.length < selectedActivity.word.length && (
                      <div className="wordle-row">
                        {currentWordleGuess.split('').map((letter, index) => (
                          <div key={index} className="wordle-cell current">
                            {letter.toUpperCase()}
                          </div>
                        ))}
                        {Array.from({length: selectedActivity.word.length - currentWordleGuess.length}).map((_, index) => (
                          <div key={index + currentWordleGuess.length} className="wordle-cell empty"></div>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  {!wordleCompleted && wordleAttempts.length < selectedActivity.word.length && (
                    <div className="wordle-input">
                      <input
                        type="text"
                        value={currentWordleGuess}
                        onChange={(e) => setCurrentWordleGuess(e.target.value.slice(0, selectedActivity.word.length).toLowerCase())}
                        placeholder={`Enter ${selectedActivity.word.length}-letter word`}
                        maxLength={selectedActivity.word.length}
                        onKeyPress={(e) => e.key === 'Enter' && handleWordleGuess()}
                        style={{ textTransform: 'uppercase' }}
                      />
                      <button 
                        onClick={handleWordleGuess} 
                        className="btn-primary"
                        disabled={currentWordleGuess.length !== selectedActivity.word.length}
                      >
                        🎯 Guess
                      </button>
                    </div>
                  )}
                  
                  <div className="wordle-legend">
                    <div className="legend-item">
                      <div className="legend-cell correct"></div>
                      <span>Correct position</span>
                    </div>
                    <div className="legend-item">
                      <div className="legend-cell present"></div>
                      <span>Wrong position</span>
                    </div>
                    <div className="legend-item">
                      <div className="legend-cell absent"></div>
                      <span>Not in word</span>
                    </div>
                  </div>
                  
                  <button 
                    onClick={handleSubmitActivity} 
                    className="btn-primary submit-btn"
                    disabled={timeRemaining === 0 && !wordleCompleted}
                  >
                    🎮 Submit Wordle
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