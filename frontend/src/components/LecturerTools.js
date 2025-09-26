// LecturerTools: Create and manage course activities (Quiz and Unscramble game).
// Provides create/edit/delete/reopen actions and form validation. Notifies
// parent via onActivitiesChange after changes so other widgets can refresh.
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './LecturerTools.css';

function LecturerTools({ courseCode, showManageMode = false, onActivitiesChange }) {
  const { user } = useAuth();
  
  // Helper: format date as dd/mm/yyyy for display/search
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };
  
  const [activities, setActivities] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(courseCode);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [showCreate, setShowCreate] = useState(!showManageMode);
  const [showManage, setShowManage] = useState(showManageMode);
  const [creating, setCreating] = useState(false);
  const [activityType, setActivityType] = useState('quiz');
  const [activityName, setActivityName] = useState('');
  const [activityDate, setActivityDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Edit modal state
  const [editingActivity, setEditingActivity] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    date_of_activity: new Date().toISOString().split('T')[0],
    questions: [],
    word: ''
  });
  const [editLoading, setEditLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [activityToDelete, setActivityToDelete] = useState(null);
  
  // Quiz-specific state
  const [questions, setQuestions] = useState([
    { text: '', type: 'multiple_choice', answer: '', options: ['', '', '', ''] }
  ]);
  
  // Jumble-specific state
  const [jumbleWord, setJumbleWord] = useState('');
  
  const [creationResult, setCreationResult] = useState(null);

  useEffect(() => {
    setSelectedCourse(courseCode);
    
    if (courseCode) {
      fetchActivities();
    }
  }, [courseCode]);

  // Load activities for this course and order by date (most recent first)
  const fetchActivities = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/activities/course/${courseCode}`);
      const activities = response.data.activities || [];
      
      // Sort activities by date (most recent first)
      const sortedActivities = activities.sort((a, b) => {
        const dateA = a.date_of_activity ? new Date(a.date_of_activity) : new Date(0);
        const dateB = b.date_of_activity ? new Date(b.date_of_activity) : new Date(0);
        
        // Handle invalid dates
        if (isNaN(dateA.getTime()) && isNaN(dateB.getTime())) return 0;
        if (isNaN(dateA.getTime())) return 1; // Put invalid dates at the end
        if (isNaN(dateB.getTime())) return -1;
        
        return dateB - dateA; // Most recent first
      });
      
      setActivities(sortedActivities);
    } catch (error) {
      console.error('Error fetching activities:', error);
      setActivities([]);
    }
  };

  // Clear the create form to defaults
  const resetCreateForm = () => {
    setActivityName('');
    setActivityType('quiz');
    setActivityDate(new Date().toISOString().split('T')[0]);
    setQuestions([{ text: '', type: 'multiple_choice', answer: '', options: ['', '', '', ''] }]);
    setJumbleWord('');
    setCreationResult(null);
  };

  // Load activity details and open the edit modal
  const openEditModal = async (activity) => {
    setEditLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/activities/${activity.activity_id}/details`);
      const data = response.data;
      
      setEditFormData({
        name: data.name || '',
        date_of_activity: data.date_of_activity || new Date().toISOString().split('T')[0],
        questions: data.questions || [],
        word: data.word || ''
      });
      setEditingActivity(activity);
    } catch (error) {
      console.error('Error fetching activity details:', error);
      alert('Failed to load activity details');
    }
    setEditLoading(false);
  };

  const closeEditModal = () => {
    setEditingActivity(null);
    setEditFormData({
      name: '',
      date_of_activity: '',
      questions: [],
      word: ''
    });
  };

  const handleEditQuestionChange = (idx, field, value) => {
    setEditFormData(prev => ({
      ...prev,
      questions: prev.questions.map((question, i) => {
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
      })
    }));
  };

  const addEditQuestion = () => {
    setEditFormData(prev => ({
      ...prev,
      questions: [...prev.questions, { text: '', type: 'multiple_choice', answer: '', options: ['', '', '', ''] }]
    }));
  };

  const removeEditQuestion = (idx) => {
    if (editFormData.questions.length > 1) {
      setEditFormData(prev => ({
        ...prev,
        questions: prev.questions.filter((_, i) => i !== idx)
      }));
    }
  };

  // Persist edited activity (quiz questions or game word)
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    
    if (!editingActivity) return;
    
    setEditLoading(true);
    try {
      const payload = {
        name: editFormData.name.trim(),
        date_of_activity: editFormData.date_of_activity
      };

      if (editingActivity.activity_type === 'quiz') {
        const validQuestions = editFormData.questions.filter(q => 
          q.text.trim() && q.answer.trim() && (q.type === 'text' || q.options.every(opt => opt.trim()))
        );
        
        payload.questions = validQuestions;
        payload.number_of_questions = validQuestions.length;
      } else if (editingActivity.activity_type === 'game') {
        payload.word = editFormData.word.trim().toLowerCase();
      }

      await axios.put(`http://localhost:5000/api/activities/${editingActivity.activity_id}`, payload);
      
      // Refresh activities list
      await fetchActivities();
      closeEditModal();
      alert('Activity updated successfully!');
      
    } catch (error) {
      console.error('Error updating activity:', error);
      const errorMessage = error.response?.data?.error || 'Failed to update activity';
      alert(`Error: ${errorMessage}`);
    }
    setEditLoading(false);
  };

  // Add a new question row to the quiz create form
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

  // Validate create form prior to submission; sets user-friendly error messages
  const validateForm = () => {
    if (!activityName.trim()) {
      setCreationResult({ error: 'Activity name is required' });
      return false;
    }

    if (activityType === 'quiz') {
      const validQuestions = questions.filter(q => 
        q.text.trim() && q.answer.trim() && (q.type === 'text' || q.options.every(opt => opt.trim()))
      );
      
      if (validQuestions.length === 0) {
        setCreationResult({ error: 'At least one complete question is required. For MC: fill all options; For text: only answer is required.' });
        return false;
      }
    } else if (activityType === 'game') {
      if (!jumbleWord.trim()) {
        setCreationResult({ error: 'Jumble word is required' });
        return false;
      }
      
      if (jumbleWord.length < 3 || jumbleWord.length > 15) {
        setCreationResult({ error: 'Jumble word must be 3-15 letters long' });
        return false;
      }
      
      if (!/^[a-zA-Z]+$/.test(jumbleWord)) {
        setCreationResult({ error: 'Jumble word must contain only letters' });
        return false;
      }
    }

    return true;
  };

  // Create a new activity (quiz or unscramble), then refresh list and notify parent
  const handleCreateActivity = async (e) => {
    e.preventDefault();
    
    console.log('Creating activity with:', { activityType, activityName, activityDate, jumbleWord, selectedCourse });
    
    if (!selectedCourse) {
      setCreationResult({ error: 'No course selected' });
      return;
    }

    if (!validateForm()) {
      console.log('Form validation failed');
      return;
    }

    setCreating(true);
    setCreationResult(null);

    try {
      let payload = {
        course_code: selectedCourse,
        activity_type: activityType === 'game' ? 'jumble' : activityType, // Convert 'game' to 'jumble' for API
        name: activityName.trim(),
        date_of_activity: activityDate,
      };

      if (activityType === 'quiz') {
        // Filter out incomplete questions and format them properly
        const validQuestions = questions.filter(q => 
          q.text.trim() && q.answer.trim() && (q.type === 'text' || q.options.every(opt => opt.trim()))
        ).map(q => ({
          text: q.text.trim(),
          type: q.type,
          answer: q.answer.trim(),
          options: (q.type === 'text' ? [] : q.options.map(opt => opt.trim()))
        }));

        payload.questions = validQuestions;
        payload.number_of_questions = validQuestions.length;
      } else if (activityType === 'game') {
        payload.word = jumbleWord.trim().toLowerCase();
        console.log('Adding word to payload:', payload.word);
      }

      console.log('Creating activity with payload:', payload);

      const response = await axios.post('http://localhost:5000/api/activities', payload);
      console.log('API response:', response.data);
      
      setCreationResult({
        success: true,
        activity_id: response.data.activity_id,
        password: response.data.random_password,
        message: `${activityType === 'quiz' ? 'Quiz' : 'Jumble game'} created successfully!`
      });

      // Refresh activities list
      await fetchActivities();
      
      // Notify parent component to refresh activities data
      if (onActivitiesChange) {
        onActivitiesChange();
      }
      
      // Reset form after successful creation
      resetCreateForm();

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

  // Open edit modal by fetching details of a specific activity
  const handleEditActivity = async (activityId) => {
    try {
      setEditLoading(true);
      const response = await axios.get(`http://localhost:5000/api/activities/${activityId}/details`);
      const activityData = response.data;
      
      setEditFormData({
        name: activityData.name,
        date_of_activity: activityData.date_of_activity || new Date().toISOString().split('T')[0],
        questions: activityData.questions || [],
        word: activityData.word || ''
      });
      
      // Set the full activity object for the modal
      setEditingActivity({
        activity_id: activityId,
        activity_type: activityData.activity_type
      });
    } catch (error) {
      console.error('Failed to load activity details:', error);
      alert('Failed to load activity details. Please try again.');
    } finally {
      setEditLoading(false);
    }
  };

  // Reopen an activity by clearing submissions on the backend
  const handleReopenActivity = async (activityId) => {
    if (!window.confirm('Are you sure you want to reopen this activity? This will delete all existing student submissions.')) {
      return;
    }
    
    try {
      await axios.post(`http://localhost:5000/api/activities/${activityId}/reopen`);
      alert('Activity reopened successfully. All previous submissions have been deleted.');
      // Refresh the activities list
      fetchActivities();
    } catch (error) {
      console.error('Failed to reopen activity:', error);
      alert('Failed to reopen activity. Please try again.');
    }
  };

  const handleDeleteActivity = (activity) => {
    setActivityToDelete(activity);
    setShowDeleteConfirm(true);
  };

  // Confirm and delete selected activity
  const confirmDeleteActivity = async () => {
    if (!activityToDelete) return;
    
    setDeleteLoading(true);
    try {
      await axios.delete(`http://localhost:5000/api/activities/${activityToDelete.activity_id}`);
      alert('Activity deleted successfully!');
      // Refresh the activities list
      await fetchActivities();
      setShowDeleteConfirm(false);
      setActivityToDelete(null);
    } catch (error) {
      console.error('Error deleting activity:', error);
      alert('Failed to delete activity. Please try again.');
    }
    setDeleteLoading(false);
  };

  const cancelDeleteActivity = () => {
    setShowDeleteConfirm(false);
    setActivityToDelete(null);
  };

  if (showManageMode) {
    return (
      <div className="lecturer-tools-container">
        <div className="tools-header">
          <h2>📋 Manage Activities</h2>
          <p>View, edit, and manage activities for {selectedCourse}</p>
        </div>

        <div className="activities-list">
          <h3>Existing Activities</h3>
          {activities.length === 0 ? (
            <p>No activities found for this course.</p>
          ) : (
            <div className="activities-grid">
              {activities.map(activity => (
                <div key={activity.activity_id} className="activity-card">
                  <div className="activity-header">
                    <h4>{activity.name}</h4>
                    <span className={`activity-type ${activity.activity_type}`}>
                      {activity.activity_type === 'quiz' ? '📝 Quiz' : '🎮 Unscramble'}
                    </span>
                  </div>
                  <div className="activity-details">
                    <p><strong>Date:</strong> {new Date(activity.date_of_activity).toLocaleDateString()}</p>
                    <p><strong>Created:</strong> {new Date(activity.created_at).toLocaleDateString()}</p>
                    {activity.activity_type === 'quiz' && (
                      <p><strong>Questions:</strong> {activity.number_of_questions || 0}</p>
                    )}
                  </div>
                  <div className="activity-actions">
                    <button 
                      className="edit-btn"
                      onClick={() => handleEditActivity(activity.activity_id)}
                      disabled={editLoading}
                    >
                      ✏️ Edit
                    </button>
                    <button 
                      className="reopen-btn"
                      onClick={() => handleReopenActivity(activity.activity_id)}
                    >
                      🔄 Reopen
                    </button>
                    <button 
                      className="delete-btn"
                      onClick={() => handleDeleteActivity(activity)}
                      style={{
                        backgroundColor: '#dc3545',
                        color: 'white',
                        border: 'none',
                        padding: '8px 12px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        marginLeft: '8px'
                      }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="lecturer-tools-container">
      <div className="tools-header">
        <h2 style={{justifyContent: 'center'}}> 🎯 Course Activities</h2>
        <p>Manage activities for {courseCode}</p>
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', marginTop: '15px' }}>
          <button 
            className={`action-btn ${showCreate ? 'active' : ''}`}
            onClick={() => {
              setShowCreate(true);
              setShowManage(false);
            }}
            style={{
              backgroundColor: showCreate ? '#ffffff' : 'rgba(255,255,255,0.2)',
              color: showCreate ? '#74cc00' : '#ffffff',
              border: '2px solid #ffffff',
              padding: '12px 24px',
              borderRadius: '8px',
              fontWeight: showCreate ? 'bold' : 'normal',
              cursor: 'pointer',
              fontSize: '16px',
              transition: 'all 0.3s ease'
            }}
          >
            📝 Create Activity
          </button>
          <button 
            className={`action-btn ${showManage ? 'active' : ''}`}
            onClick={() => {
              setShowCreate(false);
              setShowManage(true);
            }}
            style={{
              backgroundColor: showManage ? '#ffffff' : 'rgba(255,255,255,0.2)',
              color: showManage ? '#74cc00' : '#ffffff',
              border: '2px solid #ffffff',
              padding: '12px 24px',
              borderRadius: '8px',
              fontWeight: showManage ? 'bold' : 'normal',
              cursor: 'pointer',
              fontSize: '16px',
              transition: 'all 0.3s ease'
            }}
          >
            👁️ View/Edit Activities
          </button>
        </div>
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
                <option value="game">Unscramble Game</option>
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

            <div className="form-group">
              <label htmlFor="activityDate">Activity Date *</label>
              <input
                id="activityDate"
                type="date"
                value={activityDate}
                onChange={(e) => setActivityDate(e.target.value)}
                required
              />
              <small className="form-help">Closes automatically at midnight on the selected date.</small>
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
                      <label>Question Type</label>
                      <select
                        value={question.type}
                        onChange={(e) => handleQuestionChange(idx, 'type', e.target.value)}
                      >
                        <option value="multiple_choice">Multiple Choice</option>
                        <option value="text">Text</option>
                      </select>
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

                    {question.type === 'multiple_choice' && (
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
                    )}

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

            {activityType === 'game' && (
              <div className="jumble-section">
                <h4>Unscramble Configuration</h4>
                <p className="info-note">
                  Create an Unscramble game where students must unscramble a target word. 
                  Students get 3 attempts to solve it.
                </p>
                
                <div className="form-group">
                  <label htmlFor="jumbleWord">Target Word *</label>
                  <input
                    id="jumbleWord"
                    type="text"
                    value={jumbleWord}
                    onChange={(e) => setJumbleWord(e.target.value.replace(/[^a-zA-Z]/g, ''))}
                    placeholder="Enter the word students must unscramble (3-15 letters)"
                    maxLength="15"
                    style={{ textTransform: 'uppercase' }}
                  />
                  <small className="form-help">
                    Word length: {jumbleWord.length} letters | Attempts: 3
                  </small>
                </div>
              </div>
            )}

            <div className="form-actions">
              <button
                type="submit"
                disabled={!selectedCourse || creating}
              >
                {creating ? '⏳ Creating...' : `✨ Create ${activityType === 'quiz' ? 'Quiz' : 'Unscramble Game'}`}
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

      {showManage && (
        <div className="create-activity-section">
          <h3>View/Edit Activities</h3>
          
          {/* Search Bar */}
          <div style={{ marginBottom: '20px' }}>
            <input
              type="text"
              placeholder="🔍 Search activities by name, type, or date..."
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
          
          {activities.length === 0 ? (
            <div className="no-data">
              <p>No activities found for this course.</p>
              <p>Create your first activity to get started!</p>
            </div>
          ) : (
            <div className="activities-list">
              {activities
                .filter(activity => {
                  if (!searchTerm) return true;
                  const searchLower = searchTerm.toLowerCase();
                  const activityName = (activity.quiz_name || activity.game_name || '').toLowerCase();
                  const activityType = activity.activity_type?.toLowerCase() || '';
                  const activityDate = formatDate(activity.date_of_activity).toLowerCase();
                  
                  return activityName.includes(searchLower) || 
                         activityType.includes(searchLower) || 
                         activityDate.includes(searchLower);
                })
                .map(activity => (
                <div
                  key={activity.activity_id}
                  className="activity-item"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '15px',
                    border: '1px solid #e0e0e0',
                    borderRadius: '8px',
                    marginBottom: '10px',
                    backgroundColor: '#f9f9f9'
                  }}
                >
                  <div className="activity-info">
                    <h4 style={{ margin: '0 0 5px 0', color: '#2c3e50' }}>
                      {activity.activity_type === 'quiz' ? activity.quiz_name : activity.game_name}
                    </h4>
                    <p style={{ margin: '5px 0', color: '#666', fontSize: '14px' }}>
                      {formatDate(activity.date_of_activity)} | 
                      Type: {activity.activity_type} | 
                      Status: {activity.activity_completed ? 'Completed' : 'Active'}
                    </p>
                    <div style={{ margin: '5px 0' }}>
                      <strong style={{ color: '#2c3e50', fontSize: '13px' }}>Password: </strong>
                      <code style={{ 
                        backgroundColor: '#f8f9fa', 
                        padding: '4px 8px', 
                        borderRadius: '4px',
                        fontSize: '12px',
                        color: '#495057',
                        border: '1px solid #dee2e6'
                      }}>
                        {activity.activity_type === 'quiz' 
                          ? activity.quiz_random_password 
                          : activity.random_password}
                      </code>
                    </div>
                  </div>
                  <div className="activity-actions">
                    <button 
                      className="edit-btn"
                      onClick={() => handleEditActivity(activity.activity_id)}
                      disabled={editLoading}
                      style={{
                        backgroundColor: '#4a6fa5',
                        color: 'white',
                        border: 'none',
                        padding: '8px 12px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        marginRight: '8px'
                      }}
                    >
                      ✏️ Edit
                    </button>
                    <button 
                      className="reopen-btn"
                      onClick={() => handleReopenActivity(activity.activity_id)}
                      style={{
                        backgroundColor: '#28a745',
                        color: 'white',
                        border: 'none',
                        padding: '8px 12px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        marginRight: '8px'
                      }}
                    >
                      🔄 Reopen
                    </button>
                    <button 
                      className="delete-btn"
                      onClick={() => handleDeleteActivity(activity)}
                      style={{
                        backgroundColor: '#dc3545',
                        color: 'white',
                        border: 'none',
                        padding: '8px 12px',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* Edit Activity Modal */}
      {editingActivity && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '20px',
            maxWidth: '800px',
            width: '90%',
            maxHeight: '90vh',
            overflow: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, color: '#344776' }}>
                Edit {editingActivity.activity_type === 'quiz' ? 'Quiz' : 'Unscramble Game'}
              </h3>
              <button 
                onClick={closeEditModal}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#666'
                }}
              >
                ×
              </button>
            </div>

            {editLoading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <div style={{
                  border: '4px solid #f3f3f3',
                  borderTop: '4px solid #ff5050',
                  borderRadius: '50%',
                  width: '40px',
                  height: '40px',
                  animation: 'spin 1s linear infinite',
                  margin: '0 auto'
                }}></div>
                <p>Loading activity details...</p>
              </div>
            ) : (
              <form onSubmit={handleEditSubmit}>
                <div className="form-group">
                  <label htmlFor="editActivityName">Activity Name *</label>
                  <input
                    id="editActivityName"
                    type="text"
                    value={editFormData.name}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="editActivityDate">Activity Date *</label>
                  <input
                    id="editActivityDate"
                    type="date"
                    value={editFormData.date_of_activity}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, date_of_activity: e.target.value }))}
                    required
                  />
                  <small className="form-help">Closes automatically at midnight on the selected date.</small>
                </div>

                {editingActivity.activity_type === 'quiz' && (
                  <div className="quiz-questions">
                    <h4>Questions</h4>
                    <p className="info-note">Edit questions for your quiz. Question text, all options, and correct answer are required.</p>
                    
                    {editFormData.questions.map((question, idx) => (
                      <div key={idx} className="question-container">
                        <div className="question-header">
                          <h5>Question {idx + 1}</h5>
                          {editFormData.questions.length > 1 && (
                            <button
                              type="button"
                              className="remove-btn"
                              onClick={() => removeEditQuestion(idx)}
                              title="Remove question"
                            >
                              ×
                            </button>
                          )}
                        </div>

                        <div className="form-group">
                          <label>Question Type</label>
                          <select
                            value={question.type}
                            onChange={(e) => handleEditQuestionChange(idx, 'type', e.target.value)}
                          >
                            <option value="multiple_choice">Multiple Choice</option>
                            <option value="text">Text</option>
                          </select>
                        </div>

                        <div className="form-group">
                          <label>Question Text</label>
                          <input
                            type="text"
                            placeholder="Enter question text"
                            value={question.text}
                            onChange={(e) => handleEditQuestionChange(idx, 'text', e.target.value)}
                          />
                        </div>

                        {question.type === 'multiple_choice' && (
                          <div className="form-group">
                            <label>Answer Options</label>
                            {question.options.map((option, optIdx) => (
                              <input
                                key={optIdx}
                                type="text"
                                placeholder={`Option ${optIdx + 1}`}
                                value={option}
                                onChange={(e) => handleEditQuestionChange(idx, `option_${optIdx}`, e.target.value)}
                                style={{ marginBottom: '8px' }}
                              />
                            ))}
                          </div>
                        )}

                        <div className="form-group">
                          <label>Correct Answer</label>
                          <input
                            type="text"
                            placeholder="Enter the correct answer exactly as it appears in options"
                            value={question.answer}
                            onChange={(e) => handleEditQuestionChange(idx, 'answer', e.target.value)}
                          />
                        </div>
                      </div>
                    ))}
                    
                    <button
                      type="button"
                      className="add-question-btn"
                      onClick={addEditQuestion}
                    >
                      + Add Question
                    </button>
                  </div>
                )}

                {editingActivity.activity_type === 'game' && (
                  <div className="jumble-section">
                    <h4>Unscramble Configuration</h4>
                    <p className="info-note">
                      Edit the unscramble game word. Students get 3 attempts to solve it.
                    </p>
                    
                    <div className="form-group">
                      <label htmlFor="editJumbleWord">Target Word *</label>
                      <input
                        id="editJumbleWord"
                        type="text"
                        value={editFormData.word}
                        onChange={(e) => setEditFormData(prev => ({ 
                          ...prev, 
                          word: e.target.value.replace(/[^a-zA-Z]/g, '') 
                        }))}
                        placeholder="Enter the word students must unscramble (3-15 letters)"
                        maxLength="15"
                        style={{ textTransform: 'uppercase' }}
                      />
                      <small className="form-help">
                        Word length: {editFormData.word.length} letters | Attempts: 3
                      </small>
                    </div>
                  </div>
                )}

                <div className="form-actions">
                  <button
                    type="submit"
                    disabled={editLoading}
                  >
                    {editLoading ? '⏳ Updating...' : '✨ Update Activity'}
                  </button>
                  <button
                    type="button"
                    onClick={closeEditModal}
                    disabled={editLoading}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && activityToDelete && (
        <div style={{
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
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '24px',
            maxWidth: '500px',
            width: '90%',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h3 style={{ margin: 0, color: '#dc3545' }}>⚠️ Delete Activity</h3>
              <button
                onClick={cancelDeleteActivity}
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

            <div style={{ marginBottom: '20px' }}>
              <p style={{ margin: '0 0 12px 0', fontSize: '16px' }}>
                Are you sure you want to delete this activity?
              </p>
              <div style={{
                backgroundColor: '#f8f9fa',
                padding: '12px',
                borderRadius: '6px',
                border: '1px solid #dee2e6'
              }}>
                <p style={{ margin: '0 0 4px 0', fontWeight: 'bold' }}>
                  {activityToDelete.quiz_name || activityToDelete.game_name}
                </p>
                <p style={{ margin: '0', fontSize: '14px', color: '#666' }}>
                  Type: {activityToDelete.activity_type === 'quiz' ? 'Quiz' : 'Jumble Game'}
                </p>
                <p style={{ margin: '0', fontSize: '14px', color: '#666' }}>
                  Date: {new Date(activityToDelete.date_of_activity).toLocaleDateString()}
                </p>
              </div>
              <p style={{ margin: '12px 0 0 0', fontSize: '14px', color: '#dc3545', fontWeight: 'bold' }}>
                ⚠️ This action cannot be undone! All student submissions will be permanently deleted.
              </p>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '12px'
            }}>
              <button
                onClick={cancelDeleteActivity}
                style={{
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600'
                }}
                disabled={deleteLoading}
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteActivity}
                style={{
                  backgroundColor: '#dc3545',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600'
                }}
                disabled={deleteLoading}
              >
                {deleteLoading ? '⏳ Deleting...' : '🗑️ Delete Activity'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LecturerTools;