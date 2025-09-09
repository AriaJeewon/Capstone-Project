import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './LecturerTools.css';

function LecturerTools({ courseCode }) {
  const { user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(courseCode);
  
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [activityType, setActivityType] = useState('quiz');
  const [activityName, setActivityName] = useState('');
  
  // Quiz-specific state
  const [questions, setQuestions] = useState([
    { text: '', type: 'multiple_choice', answer: '', options: ['', '', '', ''] }
  ]);
  
  // Scrambled Word-specific state
  const [scrambledWord, setScrambledWord] = useState('');
  
  const [creationResult, setCreationResult] = useState(null);

  useEffect(() => {
    setSelectedCourse(courseCode);
    
    if (courseCode) {
      fetchActivities();
    }
  }, [courseCode]);

  const fetchActivities = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/activities/course/${courseCode}`);
      setActivities(response.data.activities || []);
    } catch (error) {
      console.error('Error fetching activities:', error);
      setActivities([]);
    }
  };

  const resetCreateForm = () => {
    setActivityName('');
    setActivityType('quiz');
    setQuestions([{ text: '', type: 'multiple_choice', answer: '', options: ['', '', '', ''] }]);
    setScrambledWord('');
    setCreationResult(null);
  };

  const handleAddQuestion = () => {
    setQuestions(prev => [...prev, { text: '', type: 'multiple_choice', answer: '', options: ['', '', '', ''] }]);
  };

  const handleRemoveQuestion = (idx) => {
    if (questions.length > 1) {
      setQuestions(prev => prev.filter((_, i) => i !== idx));
    }
  };

  const handleQuestionChange = (idx, field, value) => {
    setQuestions(prev => prev.map((question, i) => {
      if (i === idx) {
        if (field === 'options') {
          return { ...question, [field]: value };
        } else if (field.startsWith('option_')) {
          const optionIndex = parseInt(field.split('_')[1]);
          const newOptions = [...question.options];
          newOptions[optionIndex] = value;
          return { ...question, options: newOptions };
        } else {
          return { ...question, [field]: value };
        }
      }
      return question;
    }));
  };

  const validateForm = () => {
    if (!activityName.trim()) {
      setCreationResult({ error: 'Activity name is required' });
      return false;
    }

    if (activityType === 'quiz') {
      const validQuestions = questions.filter(q => 
        q.text.trim() && 
        q.options.every(opt => opt.trim()) && 
        q.answer.trim()
      );
      
      if (validQuestions.length === 0) {
        setCreationResult({ error: 'At least one complete question (with text, all options, and correct answer) is required' });
        return false;
      }
    } else if (activityType === 'scrambled_word') {
      if (!scrambledWord.trim()) {
        setCreationResult({ error: 'Scrambled word is required' });
        return false;
      }
      
      if (scrambledWord.length < 3 || scrambledWord.length > 15) {
        setCreationResult({ error: 'Scrambled word must be 3-15 letters long' });
        return false;
      }
      
      if (!/^[a-zA-Z]+$/.test(scrambledWord)) {
        setCreationResult({ error: 'Scrambled word must contain only letters' });
        return false;
      }
    }

    return true;
  };

  const handleCreateActivity = async (e) => {
    e.preventDefault();
    
    if (!selectedCourse) {
      setCreationResult({ error: 'No course selected' });
      return;
    }

    if (!validateForm()) {
      return;
    }

    setCreating(true);
    setCreationResult(null);

    try {
      let payload = {
        course_code: selectedCourse,
        activity_type: activityType,
        name: activityName.trim(),
      };

      if (activityType === 'quiz') {
        // Filter out incomplete questions and format them properly
        const validQuestions = questions.filter(q => 
          q.text.trim() && 
          q.options.every(opt => opt.trim()) && 
          q.answer.trim()
        ).map(q => ({
          text: q.text.trim(),
          type: q.type,
          answer: q.answer.trim(),
          options: q.options.map(opt => opt.trim())
        }));

        payload.questions = validQuestions;
        payload.number_of_questions = validQuestions.length;
      } else if (activityType === 'scrambled_word') {
        payload.word = scrambledWord.trim().toLowerCase();
      }

      console.log('Creating activity with payload:', payload);

      const response = await axios.post('http://localhost:5000/api/activities', payload);
      
      setCreationResult({
        success: true,
        activity_id: response.data.activity_id,
        password: response.data.random_password,
        message: `${activityType === 'quiz' ? 'Quiz' : 'Scrambled Word game'} created successfully!`
      });

      // Refresh activities list
      await fetchActivities();

    } catch (error) {
      console.error('Error creating activity:', error);
      const errorMessage = error.response?.data?.error || 
                          error.response?.data?.message || 
                          'Failed to create activity. Please try again.';
      setCreationResult({ error: errorMessage });
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="lecturer-tools-container">
      <div className="tools-header">
        <h2>🎯 Create Activities</h2>
        <p>Create quiz and wordle activities for {selectedCourse}</p>
      </div>

      <div className="tools-action-buttons">
        <button 
          className={`action-btn ${showCreate ? 'active' : ''}`}
          onClick={() => setShowCreate(!showCreate)}
        >
          📝 Create Activity
        </button>
      </div>

      {showCreate && (
        <div className="create-activity-section">
          <h3>Create New Activity</h3>
          
          {!selectedCourse && (
            <div className="error-message">
              No course selected.
            </div>
          )}

          <form onSubmit={handleCreateActivity}>
            <div className="form-group">
              <label htmlFor="activityType">Activity Type *</label>
              <select
                id="activityType"
                value={activityType}
                onChange={(e) => setActivityType(e.target.value)}
                required
              >
                <option value="quiz">Quiz</option>
                <option value="scrambled_word">Scrambled Word Game</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="activityName">Activity Name *</label>
              <input
                id="activityName"
                type="text"
                value={activityName}
                onChange={(e) => setActivityName(e.target.value)}
                placeholder={`Enter ${activityType} name`}
                required
              />
            </div>

            {activityType === 'quiz' && (
              <div className="quiz-questions">
                <h4>Questions</h4>
                <p className="info-note">Add questions for your quiz. Question text, all options, and correct answer are required.</p>
                
                {questions.map((question, idx) => (
                  <div key={idx} className="question-container">
                    <div className="question-header">
                      <h5>Question {idx + 1}</h5>
                      {questions.length > 1 && (
                        <button
                          type="button"
                          className="remove-btn"
                          onClick={() => handleRemoveQuestion(idx)}
                          title="Remove question"
                        >
                          ×
                        </button>
                      )}
                    </div>

                    <div className="form-group">
                      <label>Question Text</label>
                      <input
                        type="text"
                        placeholder="Enter question text"
                        value={question.text}
                        onChange={(e) => handleQuestionChange(idx, 'text', e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label>Answer Options</label>
                      {question.options.map((option, optIdx) => (
                        <input
                          key={optIdx}
                          type="text"
                          placeholder={`Option ${optIdx + 1}`}
                          value={option}
                          onChange={(e) => handleQuestionChange(idx, `option_${optIdx}`, e.target.value)}
                          style={{ marginBottom: '8px' }}
                        />
                      ))}
                    </div>

                    <div className="form-group">
                      <label>Correct Answer</label>
                      <input
                        type="text"
                        placeholder="Enter the correct answer exactly as it appears in options"
                        value={question.answer}
                        onChange={(e) => handleQuestionChange(idx, 'answer', e.target.value)}
                      />
                    </div>
                  </div>
                ))}
                
                <button
                  type="button"
                  className="add-question-btn"
                  onClick={handleAddQuestion}
                >
                  + Add Question
                </button>
              </div>
            )}

            {activityType === 'scrambled_word' && (
              <div className="scrambled-word-section">
                <h4>Scrambled Word Configuration</h4>
                <p className="info-note">
                  Create a scrambled word game where students unscramble the letters to form the correct word. 
                  They get 5 attempts to guess the word correctly.
                </p>
                
                <div className="form-group">
                  <label htmlFor="scrambledWord">Target Word *</label>
                  <input
                    id="scrambledWord"
                    type="text"
                    value={scrambledWord}
                    onChange={(e) => setScrambledWord(e.target.value.replace(/[^a-zA-Z]/g, ''))}
                    placeholder="Enter the word students must unscramble (3-15 letters)"
                    maxLength="15"
                    style={{ textTransform: 'uppercase' }}
                  />
                  <small className="form-help">
                    Word length: {scrambledWord.length} letters | Students get 5 guesses
                  </small>
                </div>
              </div>
            )}

            <div className="form-actions">
              <button
                type="submit"
                disabled={!selectedCourse || creating}
              >
                {creating ? '⏳ Creating...' : `✨ Create ${activityType === 'quiz' ? 'Quiz' : 'Scrambled Word Game'}`}
              </button>
              <button
                type="button"
                onClick={resetCreateForm}
                disabled={creating}
              >
                🔄 Reset Form
              </button>
            </div>
          </form>

          {creationResult && (
            <div className={`creation-result ${creationResult.error ? 'error-message' : ''}`}>
              {creationResult.error ? (
                <div>
                  <strong>⚠️ Error:</strong> {creationResult.error}
                </div>
              ) : (
                <div>
                  <div><strong>✅ {creationResult.message}</strong></div>
                  <div><strong>Activity ID:</strong> <code>{creationResult.activity_id}</code></div>
                  <div><strong>Password:</strong> <code>{creationResult.password}</code></div>
                  <p className="info-note">
                    💡 Share this password with students during your lecture so they can join the activity.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {selectedCourse && (
        <div className="create-activity-section">
          <h3>📚 Existing Activities for {selectedCourse}</h3>
          
          {activities.length === 0 ? (
            <div className="no-data">
              <p>📝 No activities created yet.</p>
              <p>Create your first activity above to get started!</p>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Activity Name</th>
                    <th>Type</th>
                    <th>Password</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {activities.map(activity => (
                    <tr key={activity.activity_id}>
                      <td>
                        {activity.activity_type === 'quiz' 
                          ? activity.quiz_name 
                          : activity.game_name}
                      </td>
                      <td>
                        <span style={{ 
                          backgroundColor: activity.activity_type === 'quiz' ? '#e3f2fd' : '#fff3e0', 
                          color: activity.activity_type === 'quiz' ? '#1976d2' : '#f57c00', 
                          padding: '4px 8px', 
                          borderRadius: '4px',
                          fontSize: '12px'
                        }}>
                          {activity.activity_type === 'quiz' ? '📝 Quiz' : '🎮 Scrambled Word'}
                        </span>
                      </td>
                      <td>
                        <code style={{ 
                          backgroundColor: '#f5f5f5', 
                          padding: '2px 6px', 
                          borderRadius: '3px' 
                        }}>
                          {activity.activity_type === 'quiz' 
                            ? activity.quiz_random_password 
                            : activity.random_password}
                        </code>
                      </td>
                      <td>
                        {activity.activity_type === 'quiz' 
                          ? `${activity.questions?.length || 0} questions`
                          : `Word: ${activity.word?.toUpperCase() || 'N/A'} (${activity.word?.length || 0} letters)`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default LecturerTools;