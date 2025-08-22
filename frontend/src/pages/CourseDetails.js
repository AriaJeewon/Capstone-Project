import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import LecturerTools from '../components/LecturerTools';
import StudentTools from '../components/StudentTools';
import Leaderboard from '../components/Leaderboard';
import Badges from '../components/Badges';

// Reports Section Component
const ReportsSection = ({ courseCode }) => {
  const [reportData, setReportData] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportActivity, setReportActivity] = useState('');
  const [activities, setActivities] = useState([]);
  const [topScorer, setTopScorer] = useState(null);

  useEffect(() => {
    // Fetch activities for the course to populate the dropdown
    axios.get(`http://localhost:5000/api/activities/course/${courseCode}`)
      .then(res => setActivities(res.data.activities || []))
      .catch(() => setActivities([]));
  }, [courseCode]);

  const handleGenerateReport = async () => {
    if (!courseCode) return;
    setReportLoading(true);
    setReportData(null);
    try {
      const params = new URLSearchParams({ course_code: courseCode });
      if (reportActivity) params.set('activity_id', reportActivity);
      const res = await axios.get(`http://localhost:5000/api/reports/attendance?${params.toString()}`);
      setReportData(res.data);
    } catch (err) {
      setReportData({ error: err.response?.data?.error || 'Failed to load report' });
    }
    setReportLoading(false);
  };

  const handleTopScorer = async () => {
    if (!reportActivity) return;
    try {
      const res = await axios.get(`http://localhost:5000/api/reports/top-scorer?activity_id=${encodeURIComponent(reportActivity)}`);
      setTopScorer(res.data.top);
    } catch (err) {
      setTopScorer(null);
    }
  };

  return (
    <div>
      <h4>Attendance Report</h4>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
        <label>Activity (optional):</label>
        <select value={reportActivity} onChange={(e) => setReportActivity(e.target.value)}>
          <option value="">All for course</option>
          {activities.map(a => (
            <option key={a.activity_id} value={a.activity_id}>
              {a.activity_type === 'quiz' ? a.quiz_name : a.game_name} ({a.activity_type})
            </option>
          ))}
        </select>
        <button onClick={handleGenerateReport} style={{ padding: '6px 12px' }}>Generate</button>
        <button onClick={handleTopScorer} disabled={!reportActivity} style={{ padding: '6px 12px' }}>Top Scorer</button>
      </div>
      {reportLoading && <p>Loading report...</p>}
      {reportData && reportData.error && (
        <p style={{ color: '#b00' }}>{reportData.error}</p>
      )}
      {reportData && reportData.attendance && (
        <div>
          <p><strong>Course:</strong> {reportData.course_code}</p>
          {reportData.activity_id && <p><strong>Activity ID:</strong> {reportData.activity_id}</p>}
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: 6 }}>Student Number</th>
                <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: 6 }}>Name</th>
                <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: 6 }}>Attended</th>
              </tr>
            </thead>
            <tbody>
              {reportData.attendance.map((row) => (
                <tr key={row.student_number}>
                  <td style={{ padding: 6, borderBottom: '1px solid #eee' }}>{row.student_number}</td>
                  <td style={{ padding: 6, borderBottom: '1px solid #eee' }}>{row.name}</td>
                  <td style={{ padding: 6, borderBottom: '1px solid #eee' }}>{row.attended ? 'Yes' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {topScorer && (
        <div style={{ marginTop: 12 }}>
          <p><strong>Top scorer:</strong> {topScorer.name} ({topScorer.student_number}) with score {topScorer.score}</p>
        </div>
      )}
    </div>
  );
};

function CourseDetails({ courseCode, onBack }) {
  const { user } = useAuth();
  const [courseData, setCourseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch course details when component loads
  useEffect(() => {
    if (courseCode) {
      fetchCourseDetails();
    }
  }, [courseCode]);

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.get(`http://localhost:5000/api/courses/${courseCode}`);
      setCourseData(response.data);
      
    } catch (err) {
      console.error('Error fetching course details:', err);
      setError('Failed to load course details');
      
      // Fallback data for development
      setCourseData({
        course_code: courseCode,
        course_name: 'Sample Course',
        lecturer_name: 'Dr. Sample',
        students: [],
        recent_activities: [],
        total_students: 0
      });
    } finally {
      setLoading(false);
    }
  };

  // Styles
  const containerStyle = {
    padding: '20px',
    maxWidth: '1200px',
    margin: '0 auto'
  };

  const headerStyle = {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    border: '1px solid #ddd',
    marginBottom: '20px',
    boxShadow: '5px #ff5050'
  };

  const tabsStyle = {
    display: 'flex',
    backgroundColor: 'white',
    borderRadius: '8px 8px 0 0',
    border: '1px solid #ddd',
    borderBottom: 'none',
    flexWrap: 'wrap'
  };

  const tabStyle = {
    padding: '12px 24px',
    cursor: 'pointer',
    borderRight: '1px solid #ddd',
    backgroundColor: '#f8f9fa',
    color: '#666',
    flex: '1',
    textAlign: 'center',
    minWidth: '120px'
  };

  const activeTabStyle = {
    ...tabStyle,
    backgroundColor: 'white',
    color: '#ff5050',
    fontWeight: 'bold'
  };

  const contentStyle = {
    backgroundColor: 'white',
    padding: '20px',
    border: '1px solid #ddd',
    borderRadius: '0 0 8px 8px',
    minHeight: '400px'
  };

  const buttonStyle = {
    backgroundColor: '#ff5050',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    margin: '5px'
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <h3>Loading course details...</h3>
        <div style={{ 
          border: '4px solid #f3f3f3',
          borderTop: '4px solid #ff5050',
          borderRadius: '50%',
          width: '40px',
          height: '40px',
          animation: 'spin 1s linear infinite',
          margin: '20px auto'
        }}></div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={containerStyle}>
        <div style={{
          backgroundColor: '#f8d7da',
          color: '#721c24',
          padding: '20px',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <h3>Error Loading Course</h3>
          <p>{error}</p>
          <button 
            onClick={onBack}
            style={buttonStyle}
          >
            ← Back to Dashboard
          </button>
          <button 
            onClick={fetchCourseDetails}
            style={{
              ...buttonStyle,
              backgroundColor: '#ff5050',
              marginLeft: '10px'
            }}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Render the overview tab content
  const renderOverviewTab = () => (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div style={{
          padding: '20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <h4 style={{ color: '#13a3a4', margin: '0 0 10px 0' }}>🧑‍🎓 Enrolled Students</h4>
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
            {courseData.total_students}
          </p>
        </div>
        
        <div style={{
          padding: '20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <h4 style={{ color: '#13a3a4', margin: '0 0 10px 0' }}>🧩 Activities Created</h4>
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
            {courseData.recent_activities?.length || 0}
          </p>
        </div>
        
        <div style={{
          padding: '20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <h4 style={{ color: '#13a3a4', margin: '0 0 10px 0' }}>🪜 Avg Attendance</h4>
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
            85%
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
        {user?.user_type === 'lecturer' && (
          <button 
            onClick={() => setActiveTab('activities')}
            style={{
              ...buttonStyle,
              backgroundColor: '#ff5050'
            }}
          >
            Create New Activity
          </button>
        )}
        <button 
          onClick={() => setActiveTab('students')}
          style={buttonStyle}
        >
          View Students
        </button>
        <button 
          onClick={() => setActiveTab('leaderboard')}
          style={buttonStyle}
        >
          View Leaderboard
        </button>
        {user?.user_type === 'student' && (
          <button 
            onClick={() => setActiveTab('badges')}
            style={buttonStyle}
          >
            View Badges
          </button>
        )}
      </div>
    </div>
  );

  // Render the students tab content
  const renderStudentsTab = () => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h4>Enrolled Students ({courseData.total_students})</h4>
        <button 
          onClick={() => alert('Export feature coming soon!')}
          style={{
            ...buttonStyle,
            fontSize: '14px',
            padding: '8px 16px'
          }}
        >
          📥 Export List
        </button>
      </div>

      {courseData.students && courseData.students.length > 0 ? (
        <div style={{ backgroundColor: '#f8f9fa', borderRadius: '8px', overflow: 'hidden' }}>
          {/* Table Header */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr 100px',
            padding: '15px 20px',
            backgroundColor: '#e9ecef',
            fontWeight: 'bold',
            borderBottom: '1px solid #ddd'
          }}>
            <span>Student Name</span>
            <span>Student Number</span>
            <span>Year of Study</span>
            <span>Actions</span>
          </div>

          {/* Student Rows */}
          {courseData.students.map((student, index) => (
            <div key={student.student_number} style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr 100px',
              padding: '15px 20px',
              borderBottom: index < courseData.students.length - 1 ? '1px solid #ddd' : 'none',
              alignItems: 'center'
            }}>
              <span>{student.student_name}</span>
              <span>{student.student_number}</span>
              <span>Year {student.year_of_degree || 'N/A'}</span>
              <button style={{
                ...buttonStyle,
                fontSize: '12px',
                padding: '4px 8px',
                backgroundColor: '#6c757d'
              }}>
                View
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
          <h4>No students enrolled yet</h4>
          <p>Students will appear here once they're enrolled in this course.</p>
        </div>
      )}
    </div>
  );

  return (
    <div style={containerStyle}>
      {/* Course Header */}
      <div style={headerStyle}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-start', flexWrap: 'wrap'}}>
          <div>
            <h1 style={{ margin: '0 0 5px 0', color: '#344776' }}>
              {courseData.course_code}
            </h1>
            <h2 style={{ margin: '0 0 10px 0', color: '#13a3a4' }}>
              {courseData.course_name}
            </h2>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div style={tabsStyle}>
        <div 
          style={activeTab === 'overview' ? activeTabStyle : tabStyle}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </div>
        <div 
          style={activeTab === 'students' ? activeTabStyle : tabStyle}
          onClick={() => setActiveTab('students')}
        >
          Students ({courseData.total_students})
        </div>
        
        {user?.user_type === 'lecturer' ? (
          <>
            <div 
              style={activeTab === 'activities' ? activeTabStyle : tabStyle}
              onClick={() => setActiveTab('activities')}
            >
              Create Activities
            </div>
            <div 
              style={activeTab === 'reports' ? activeTabStyle : tabStyle}
              onClick={() => setActiveTab('reports')}
            >
              Reports
            </div>
          </>
        ) : (
          <>
            <div 
              style={activeTab === 'activities' ? activeTabStyle : tabStyle}
              onClick={() => setActiveTab('activities')}
            >
              Activities
            </div>
            <div 
              style={activeTab === 'badges' ? activeTabStyle : tabStyle}
              onClick={() => setActiveTab('badges')}
            >
              Badges
            </div>
          </>
        )}
        
        <div 
          style={activeTab === 'leaderboard' ? activeTabStyle : tabStyle}
          onClick={() => setActiveTab('leaderboard')}
        >
          Leaderboard
        </div>
      </div>

      {/* Tab Content */}
      <div style={contentStyle}>
        {activeTab === 'overview' && renderOverviewTab()}
        {activeTab === 'students' && renderStudentsTab()}
        {activeTab === 'activities' && (
          user?.user_type === 'lecturer' ? (
            <LecturerTools courseCode={courseCode} />
          ) : (
            <StudentTools courseCode={courseCode} />
          )
        )}
        {activeTab === 'reports' && (
          <ReportsSection courseCode={courseCode} />
        )}
        {activeTab === 'leaderboard' && (
          <Leaderboard courseCode={courseCode} />
        )}
        {activeTab === 'badges' && (
          <Badges courseCode={courseCode} />
        )}
      </div>
    </div>
  );
}

export default CourseDetails;