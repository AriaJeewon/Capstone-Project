import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import LecturerTools from '../components/LecturerTools';
import StudentTools from '../components/StudentTools';
import Badges from '../components/Badges';
import CompletedActivities from '../components/CompletedActivities';
import Garden from '../components/Garden';

// Reports Section Component
const ReportsSection = ({ courseCode, onClose }) => {
  const [reportData, setReportData] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportActivity, setReportActivity] = useState('');
  const [activities, setActivities] = useState([]);
  const [topScorer, setTopScorer] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [atRisk, setAtRisk] = useState([]);
  const [selectedEmails, setSelectedEmails] = useState([]);
  const [emailSubject, setEmailSubject] = useState('Attendance Notice');
  const [emailBody, setEmailBody] = useState('Dear student, our records indicate your attendance is below 60%. Please reach out to your lecturer to discuss.');
  const [dailyReportData, setDailyReportData] = useState(null);
  const [showDailyReport, setShowDailyReport] = useState(false);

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
    setDailyReportData(null);
    setShowDailyReport(false);
    try {
      const params = new URLSearchParams({ course_code: courseCode });
      if (statusFilter) params.set('status', statusFilter);
      if (startDate) params.set('start_date', startDate);
      if (endDate) params.set('end_date', endDate);
      const res = await axios.get(`http://localhost:5000/api/reports/attendance?${params.toString()}`);
      setReportData(res.data);
    } catch (err) {
      setReportData({ error: err.response?.data?.error || 'Failed to load report' });
    }
    setReportLoading(false);
  };

  const handleGenerateDailyReport = async () => {
    if (!courseCode || !startDate || !endDate) {
      alert('Please select both start and end dates for daily report');
      return;
    }
    setReportLoading(true);
    setDailyReportData(null);
    setShowDailyReport(false);
    try {
      const params = new URLSearchParams({ 
        course_code: courseCode,
        start_date: startDate,
        end_date: endDate
      });
      const res = await axios.get(`http://localhost:5000/api/reports/daily-attendance?${params.toString()}`);
      setDailyReportData(res.data);
      setShowDailyReport(true);
    } catch (err) {
      setDailyReportData({ error: err.response?.data?.error || 'Failed to load daily report' });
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

  const handleAtRisk = async () => {
    if (!courseCode) return;
    try {
      const res = await axios.get(`http://localhost:5000/api/reports/at-risk?course_code=${encodeURIComponent(courseCode)}&threshold=60`);
      setAtRisk(res.data.at_risk || []);
      setSelectedEmails([]);
    } catch (err) {
      setAtRisk([]);
    }
  };

  const toggleEmailSelection = (email) => {
    setSelectedEmails(prev => prev.includes(email) ? prev.filter(e => e !== email) : [...prev, email]);
  };

  const sendEmails = async () => {
    if (selectedEmails.length === 0) return;
    try {
      const res = await axios.post('http://localhost:5000/api/reports/email-students', {
        emails: selectedEmails,
        subject: emailSubject,
        body: emailBody
      });
      alert(`Emails queued: ${res.data.results.length}`);
    } catch (err) {
      alert('Failed to queue emails');
    }
  };

  return (
    <div>
      <div style={{ backgroundColor: 'white', border: '1px solid #ddd', borderRadius: 8, padding: 16, marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h4 style={{ margin: 0, color: '#344776' }}>Attendance Report</h4>
          {onClose && (
            <button 
              onClick={onClose}
              style={{ 
                padding: '6px 12px', 
                backgroundColor: '#6c757d', 
                color: 'white', 
                border: 'none', 
                borderRadius: 4,
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              ✕ Close
            </button>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10, flexWrap: 'wrap' }}>
          <label style={{ color: '#344776' }}>Status:</label>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: 6, borderRadius: 6, border: '1px solid #ccc' }}>
            <option value="all">All</option>
            <option value="present">Present</option>
            <option value="absent">Absent</option>
          </select>
          <label style={{ color: '#344776' }}>From:</label>
          <input type="date" value={startDate} onChange={(e)=>setStartDate(e.target.value)} style={{ padding: 6, borderRadius: 6, border: '1px solid #ccc' }} />
          <label style={{ color: '#344776' }}>To:</label>
          <input type="date" value={endDate} onChange={(e)=>setEndDate(e.target.value)} style={{ padding: 6, borderRadius: 6, border: '1px solid #ccc' }} />
          <button onClick={handleGenerateReport} style={{ padding: '8px 12px', backgroundColor: '#ff5050', color: 'white', border: 'none', borderRadius: 6 }}>Generate</button>
          <button onClick={handleGenerateDailyReport} style={{ padding: '8px 12px', backgroundColor: '#13a3a4', color: 'white', border: 'none', borderRadius: 6 }}>Daily Breakdown</button>
          <button onClick={handleAtRisk} style={{ padding: '8px 12px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: 6 }}>At-Risk (&lt;60%)</button>
        </div>
        {reportLoading && <p>Loading report...</p>}
        {reportData && reportData.error && (
          <p style={{ color: '#b00' }}>{reportData.error}</p>
        )}
        {reportData && reportData.attendance && (
          <div style={{ backgroundColor: '#f8f9fa', borderRadius: 8, overflow: 'hidden' }}>
            <div style={{ padding: '10px 12px', borderBottom: '1px solid #ddd', backgroundColor: 'white' }}>
              <p style={{ margin: 0 }}><strong>Course:</strong> {reportData.course_code}{reportData.activity_id ? ` | Activity: ${reportData.activity_id}` : ''}</p>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: 10, backgroundColor: '#e9ecef' }}>Student Number</th>
                  <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: 10, backgroundColor: '#e9ecef' }}>Name</th>
                  <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: 10, backgroundColor: '#e9ecef' }}>Email</th>
                  <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: 10, backgroundColor: '#e9ecef' }}>Attended</th>
                </tr>
              </thead>
              <tbody>
                {reportData.attendance.map((row) => (
                  <tr key={row.student_number}>
                    <td style={{ padding: 10, borderBottom: '1px solid #eee' }}>{row.student_number}</td>
                    <td style={{ padding: 10, borderBottom: '1px solid #eee' }}>{row.name}</td>
                    <td style={{ padding: 10, borderBottom: '1px solid #eee' }}>{row.email}</td>
                    <td style={{ padding: 10, borderBottom: '1px solid #eee' }}>{row.attended ? '✅' : '❌'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Daily Attendance Breakdown */}
      {showDailyReport && dailyReportData && (
        <div style={{ marginTop: 20, backgroundColor: 'white', border: '1px solid #ddd', borderRadius: 8, padding: 16 }}>
          <h4 style={{ marginTop: 0, color: '#344776' }}>
            Daily Attendance Breakdown ({dailyReportData.start_date} to {dailyReportData.end_date})
          </h4>
          {dailyReportData.error ? (
            <p style={{ color: '#b00' }}>{dailyReportData.error}</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: 10, backgroundColor: '#e9ecef', position: 'sticky', left: 0, backgroundColor: '#e9ecef' }}>Student</th>
                    {Object.keys(dailyReportData.daily_attendance).sort().map(date => (
                      <th key={date} style={{ textAlign: 'center', borderBottom: '1px solid #ccc', padding: 10, backgroundColor: '#e9ecef', minWidth: '120px' }}>
                        <div>{new Date(date).toLocaleDateString()}</div>
                        <div style={{ fontSize: '12px', color: '#666' }}>
                          {dailyReportData.daily_attendance[date].activities.length} activity(ies)
                        </div>
                      </th>
                    ))}
                    <th style={{ textAlign: 'center', borderBottom: '1px solid #ccc', padding: 10, backgroundColor: '#e9ecef' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {dailyReportData.students.map(student => {
                    const studentNum = student.student_number;
                    let totalAttended = 0;
                    let totalActivities = 0;
                    
                    return (
                      <tr key={studentNum}>
                        <td style={{ padding: 10, borderBottom: '1px solid #eee', position: 'sticky', left: 0, backgroundColor: 'white' }}>
                          <div style={{ fontWeight: 'bold' }}>{student.name}</div>
                          <div style={{ fontSize: '12px', color: '#666' }}>{student.student_number}</div>
                        </td>
                        {Object.keys(dailyReportData.daily_attendance).sort().map(date => {
                          const dayData = dailyReportData.daily_attendance[date].student_attendance[studentNum];
                          totalAttended += dayData.attended_count;
                          totalActivities += dayData.total_activities;
                          
                          return (
                            <td key={date} style={{ padding: 10, borderBottom: '1px solid #eee', textAlign: 'center' }}>
                              <div style={{ 
                                display: 'flex', 
                                flexDirection: 'column', 
                                alignItems: 'center',
                                gap: '4px'
                              }}>
                                <div style={{
                                  fontSize: '18px',
                                  color: dayData.attended_any ? '#28a745' : '#dc3545'
                                }}>
                                  {dayData.attended_any ? '✅' : '❌'}
                                </div>
                                <div style={{ fontSize: '12px', color: '#666' }}>
                                  {dayData.attended_count}/{dayData.total_activities}
                                </div>
                                {dayData.attended_activities.length > 0 && (
                                  <div style={{ fontSize: '10px', color: '#666' }}>
                                    {dayData.attended_activities.map(act => (
                                      <div key={act.activity_id} style={{ marginBottom: '2px' }}>
                                        {act.type === 'quiz' ? '📝' : '🎮'} {act.name.substring(0, 15)}...
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </td>
                          );
                        })}
                        <td style={{ padding: 10, borderBottom: '1px solid #eee', textAlign: 'center', backgroundColor: '#f8f9fa' }}>
                          <div style={{ fontWeight: 'bold' }}>
                            {totalAttended}/{totalActivities}
                          </div>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            {totalActivities > 0 ? Math.round((totalAttended / totalActivities) * 100) : 0}%
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {topScorer && (
        <div style={{ marginTop: 12 }}>
          <p><strong>Top scorer:</strong> {topScorer.name} ({topScorer.student_number}) with score {topScorer.score}</p>
        </div>
      )}

      {/* At-Risk Panel */}
      {atRisk && (
        <div style={{ marginTop: 20, backgroundColor: 'white', border: '1px solid #ddd', borderRadius: 8, padding: 16 }}>
          <h4 style={{ marginTop: 0, color: '#344776' }}>At-Risk Students (&lt; 60% attendance)</h4>
          {atRisk.length === 0 ? (
            <p>No students below threshold.</p>
          ) : (
            <>
              <div style={{ marginBottom: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder="Email subject"
                  style={{ flex: 1, minWidth: 220, padding: 8, borderRadius: 6, border: '1px solid #ccc' }}
                />
                <button onClick={() => setSelectedEmails(atRisk.map(s => s.email))} style={{ padding: '8px 12px', backgroundColor: '#ff5050', color: 'white', border: 'none', borderRadius: 6 }}>Select All</button>
                <button onClick={() => setSelectedEmails([])} style={{ padding: '8px 12px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: 6 }}>Clear Selection</button>
              </div>
              <textarea
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                rows={4}
                style={{ width: '100%', marginBottom: 10, padding: 8, borderRadius: 6, border: '1px solid #ccc' }}
              />
              <button onClick={sendEmails} disabled={selectedEmails.length === 0} style={{ padding: '8px 12px', marginBottom: 10, backgroundColor: selectedEmails.length === 0 ? '#aaa' : '#13a3a4', color: 'white', border: 'none', borderRadius: 6 }}>Send Email to Selected ({selectedEmails.length})</button>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: 10, backgroundColor: '#e9ecef' }}>Select</th>
                    <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: 10, backgroundColor: '#e9ecef' }}>Student Number</th>
                    <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: 10, backgroundColor: '#e9ecef' }}>Name</th>
                    <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: 10, backgroundColor: '#e9ecef' }}>Email</th>
                    <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: 10, backgroundColor: '#e9ecef' }}>% Attendance</th>
                    <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: 10, backgroundColor: '#e9ecef' }}>Completed/Total</th>
                  </tr>
                </thead>
                <tbody>
                  {atRisk.map(s => (
                    <tr key={s.student_number}>
                      <td style={{ padding: 10, borderBottom: '1px solid #eee' }}>
                        <input
                          type="checkbox"
                          checked={selectedEmails.includes(s.email)}
                          onChange={() => toggleEmailSelection(s.email)}
                        />
                      </td>
                      <td style={{ padding: 10, borderBottom: '1px solid #eee' }}>{s.student_number}</td>
                      <td style={{ padding: 10, borderBottom: '1px solid #eee' }}>{s.name}</td>
                      <td style={{ padding: 10, borderBottom: '1px solid #eee' }}>{s.email}</td>
                      <td style={{ padding: 10, borderBottom: '1px solid #eee' }}>{s.attendance_percentage.toFixed(1)}%</td>
                      <td style={{ padding: 10, borderBottom: '1px solid #eee' }}>{s.activities_completed}/{s.total_activities}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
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
  const [activeActivitySubTab, setActiveActivitySubTab] = useState('create'); // For lecturer activities
  const [showReports, setShowReports] = useState(false); // Control reports visibility
  
  // Student stats modal state
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentStats, setStudentStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);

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

  const fetchStudentStats = async (studentNumber) => {
    setStatsLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/reports/student-stats?course_code=${courseCode}&student_number=${studentNumber}`);
      setStudentStats(response.data);
    } catch (error) {
      console.error('Error fetching student stats:', error);
      setStudentStats(null);
    }
    setStatsLoading(false);
  };

  const openStudentModal = (student) => {
    setSelectedStudent(student);
    fetchStudentStats(student.student_number);
  };

  const closeStudentModal = () => {
    setSelectedStudent(null);
    setStudentStats(null);
  };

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
            gridTemplateColumns: user?.user_type === 'lecturer' ? '1fr 1fr 1fr 100px' : '1fr 1fr 1fr',
            padding: '15px 20px',
            backgroundColor: '#e9ecef',
            fontWeight: 'bold',
            borderBottom: '1px solid #ddd'
          }}>
            <span>Student Name</span>
            <span>Student Number</span>
            <span>Year of Study</span>
            {user?.user_type === 'lecturer' && <span>Actions</span>}
          </div>

          {/* Student Rows */}
          {courseData.students.map((student, index) => (
            <div key={student.student_number} style={{
              display: 'grid',
              gridTemplateColumns: user?.user_type === 'lecturer' ? '1fr 1fr 1fr 100px' : '1fr 1fr 1fr',
              padding: '15px 20px',
              borderBottom: index < courseData.students.length - 1 ? '1px solid #ddd' : 'none',
              alignItems: 'center'
            }}>
              <span>{student.student_name}</span>
              <span>{student.student_number}</span>
              <span>Year {student.year_of_degree || 'N/A'}</span>
              {user?.user_type === 'lecturer' && (
                <button 
                  onClick={() => openStudentModal(student)}
                  style={{
                    ...buttonStyle,
                    fontSize: '12px',
                    padding: '4px 8px',
                    backgroundColor: '#6c757d'
                  }}
                >
                  View
                </button>
              )}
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
              Activities
            </div>
            <div 
              style={activeTab === 'reports' ? activeTabStyle : tabStyle}
              onClick={() => {
                setActiveTab('reports');
                setShowReports(true);
              }}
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
            <div 
              style={activeTab === 'garden' ? activeTabStyle : tabStyle}
              onClick={() => setActiveTab('garden')}
            >
              Garden
            </div>
          </>
        )}
        
        
      </div>

      {/* Tab Content */}
      <div style={contentStyle}>
        {activeTab === 'overview' && renderOverviewTab()}
        {activeTab === 'students' && renderStudentsTab()}
        {activeTab === 'activities' && (
          user?.user_type === 'lecturer' ? (
            <div>
              {/* Sub-tabs for lecturers: Create and Manage */}
              <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                <button
                  onClick={() => setActiveActivitySubTab('create')}
                  style={{
                    backgroundColor: activeActivitySubTab === 'create' ? '#ff5050' : '#6c757d', 
                    color: 'white', 
                    border: 'none', 
                    padding: '8px 16px', 
                    borderRadius: 6,
                    fontWeight: activeActivitySubTab === 'create' ? 'bold' : 'normal'
                  }}
                >Create Activity</button>
                <button
                  onClick={() => setActiveActivitySubTab('manage')}
                  style={{
                    backgroundColor: activeActivitySubTab === 'manage' ? '#ff5050' : '#6c757d', 
                    color: 'white', 
                    border: 'none', 
                    padding: '8px 16px', 
                    borderRadius: 6,
                    fontWeight: activeActivitySubTab === 'manage' ? 'bold' : 'normal'
                  }}
                >View/Edit Activities</button>
              </div>
              
              {/* Sub-tab content */}
              {activeActivitySubTab === 'create' && (
                <LecturerTools courseCode={courseCode} />
              )}
              {activeActivitySubTab === 'manage' && (
                <div>
                  <h3 style={{ color: '#344776', marginBottom: 16 }}>Manage Activities</h3>
                  <LecturerTools courseCode={courseCode} showManageMode={true} />
                </div>
              )}
            </div>
          ) : (
            <div>
              {/* Sub-tabs for students: Activities and Completed */}
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <button
                  onClick={() => setActiveTab('activities')}
                  style={{
                    backgroundColor: '#ff5050', color: 'white', border: 'none', padding: '8px 12px', borderRadius: 6
                  }}
                >Activities</button>
                <button
                  onClick={() => setActiveTab('completed')}
                  style={{
                    backgroundColor: '#6c757d', color: 'white', border: 'none', padding: '8px 12px', borderRadius: 6
                  }}
                >Completed</button>
              </div>
              <StudentTools courseCode={courseCode} />
            </div>
          )
        )}
        {activeTab === 'completed' && user?.user_type === 'student' && (
          <CompletedActivities studentNumber={user?.student_number} courseCode={courseCode} />
        )}
        {activeTab === 'reports' && showReports && (
          <ReportsSection 
            courseCode={courseCode} 
            onClose={() => setShowReports(false)}
          />
        )}
        
        {activeTab === 'badges' && (
          <Badges courseCode={courseCode} />
        )}

        {activeTab === 'garden' && (
          <Garden courseCode={courseCode} />
        )}
      </div>

      {/* Student Stats Modal */}
      {selectedStudent && (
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
            maxWidth: '500px',
            width: '90%',
            maxHeight: '80vh',
            overflow: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, color: '#344776' }}>Student Details</h3>
              <button 
                onClick={closeStudentModal}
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
            
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ color: '#13a3a4', margin: '0 0 10px 0' }}>Basic Info</h4>
              <p><strong>Name:</strong> {selectedStudent.student_name}</p>
              <p><strong>Student Number:</strong> {selectedStudent.student_number}</p>
              <p><strong>Year of Study:</strong> {selectedStudent.year_of_degree || 'N/A'}</p>
            </div>

            {statsLoading ? (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <div style={{
                  border: '4px solid #f3f3f3',
                  borderTop: '4px solid #ff5050',
                  borderRadius: '50%',
                  width: '40px',
                  height: '40px',
                  animation: 'spin 1s linear infinite',
                  margin: '0 auto'
                }}></div>
                <p>Loading stats...</p>
              </div>
            ) : studentStats ? (
              <div>
                <h4 style={{ color: '#13a3a4', margin: '0 0 15px 0' }}>Performance Stats</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }}>
                  <div style={{ padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '8px', textAlign: 'center' }}>
                    <h5 style={{ margin: '0 0 5px 0', color: '#ff5050' }}>Attendance</h5>
                    <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
                      {studentStats.attendance_percentage.toFixed(1)}%
                    </p>
                    <small style={{ color: '#666' }}>
                      {studentStats.activities_completed}/{studentStats.total_activities} activities
                    </small>
                  </div>
                  <div style={{ padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '8px', textAlign: 'center' }}>
                    <h5 style={{ margin: '0 0 5px 0', color: '#13a3a4' }}>Quiz Average</h5>
                    <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
                      {studentStats.average_quiz_score.toFixed(1)}%
                    </p>
                    <small style={{ color: '#666' }}>Quiz scores only</small>
                  </div>
                </div>
                {studentStats.last_completed_at && (
                  <p style={{ color: '#666', fontSize: '14px' }}>
                    <strong>Last Activity:</strong> {new Date(studentStats.last_completed_at).toLocaleDateString()}
                  </p>
                )}
              </div>
            ) : (
              <p style={{ color: '#666', textAlign: 'center' }}>Unable to load student statistics.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default CourseDetails;