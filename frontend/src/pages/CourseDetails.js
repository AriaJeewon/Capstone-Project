import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import LecturerTools from '../components/LecturerTools';
import StudentTools from '../components/StudentTools';
import Badges from '../components/Badges';
import CompletedActivities from '../components/CompletedActivities';

// Reports Section Component
const ReportsSection = ({ courseCode }) => {
  const [reportData, setReportData] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportActivity, setReportActivity] = useState('');
  const [activities, setActivities] = useState([]);
  const [attendanceStatus, setAttendanceStatus] = useState('all');
  const [poorAttendanceData, setPoorAttendanceData] = useState(null);
  const [emailMessage, setEmailMessage] = useState('Please attend more lectures to improve your attendance record.');
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [showPoorAttendance, setShowPoorAttendance] = useState(false);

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
      if (attendanceStatus !== 'all') params.set('attendance_status', attendanceStatus);
      
      const res = await axios.get(`http://localhost:5000/api/reports/attendance?${params.toString()}`);
      setReportData(res.data);
    } catch (err) {
      setReportData({ error: err.response?.data?.error || 'Failed to load report' });
    }
    setReportLoading(false);
  };

  const handlePoorAttendance = async () => {
    if (!courseCode) return;
    try {
      const res = await axios.get(`http://localhost:5000/api/reports/poor-attendance?course_code=${courseCode}`);
      setPoorAttendanceData(res.data);
      setShowPoorAttendance(true);
    } catch (err) {
      console.error('Error fetching poor attendance:', err);
    }
  };

  const handleSendEmailReminder = async () => {
    if (selectedStudents.length === 0) return;
    
    try {
      const emails = selectedStudents.map(student => student.email);
      await axios.post('http://localhost:5000/api/reports/send-email-reminder', {
        emails: emails,
        message: emailMessage
      });
      alert(`Email reminders sent to ${emails.length} students!`);
      setSelectedStudents([]);
    } catch (err) {
      console.error('Error sending emails:', err);
      alert('Error sending email reminders');
    }
  };

  const toggleStudentSelection = (student) => {
    setSelectedStudents(prev => {
      const isSelected = prev.some(s => s.student_number === student.student_number);
      if (isSelected) {
        return prev.filter(s => s.student_number !== student.student_number);
      } else {
        return [...prev, student];
      }
    });
  };

  return (
    <div>
      <h4>Enhanced Attendance Report</h4>
      
      {/* Report Filters */}
      <div style={{ 
        backgroundColor: '#f8f9fa', 
        padding: '20px', 
        borderRadius: '8px', 
        marginBottom: '20px',
        border: '1px solid #dee2e6'
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '15px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Activity: *</label>
            <select 
              value={reportActivity} 
              onChange={(e) => setReportActivity(e.target.value)}
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
              required
            >
              <option value="">Select Activity</option>
              {activities.map(a => (
                <option key={a.activity_id} value={a.activity_id}>
                  {a.activity_type === 'quiz' ? '📝' : '🎮'} {a.activity_type === 'quiz' ? a.quiz_name : a.game_name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Attendance Status:</label>
            <select 
              value={attendanceStatus} 
              onChange={(e) => setAttendanceStatus(e.target.value)}
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
            >
              <option value="all">All Students</option>
              <option value="present">Present Only</option>
              <option value="absent">Absent Only</option>
            </select>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button 
            onClick={handleGenerateReport} 
            style={{ 
              padding: '10px 20px', 
              backgroundColor: '#007bff', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px', 
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
            disabled={reportLoading}
          >
            {reportLoading ? '⏳ Generating...' : '📊 Generate Report'}
          </button>
          <button 
            onClick={handlePoorAttendance} 
            style={{ 
              padding: '10px 20px', 
              backgroundColor: '#dc3545', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px', 
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            📉 Poor Attendance
          </button>
        </div>
      </div>
      {reportLoading && <p>Loading report...</p>}
      {reportData && reportData.error && (
        <p style={{ color: '#b00' }}>{reportData.error}</p>
      )}
      {reportData && !reportData.error && (
        <div style={{ 
          backgroundColor: 'white', 
          padding: '20px', 
          borderRadius: '8px', 
          border: '1px solid #dee2e6',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          {/* Report Summary */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
            gap: '15px', 
            marginBottom: '20px',
            padding: '15px',
            backgroundColor: '#f8f9fa',
            borderRadius: '6px'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#007bff' }}>
                {reportData.total_students}
              </div>
              <div style={{ fontSize: '14px', color: '#666' }}>Total Enrolled</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#28a745' }}>
                {reportData.present_count || 0}
              </div>
              <div style={{ fontSize: '14px', color: '#666' }}>Present</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#dc3545' }}>
                {reportData.absent_count || 0}
              </div>
              <div style={{ fontSize: '14px', color: '#666' }}>Absent</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ffc107' }}>
                {reportData.filtered_count || reportData.attendance?.length || 0}
              </div>
              <div style={{ fontSize: '14px', color: '#666' }}>Showing</div>
            </div>
          </div>

          {/* Report Details */}
          <div>
            <h5 style={{ marginBottom: '15px', color: '#495057' }}>
              📊 Report Details
            </h5>
            <p style={{ marginBottom: '10px', color: '#666' }}>
              <strong>Course:</strong> {reportData.course_code} | 
              <strong> Activity:</strong> {reportData.activity_id} | 
              <strong>Filter:</strong> {reportData.attendance_status === 'all' ? 'All Students' : 
                                      reportData.attendance_status === 'present' ? 'Present Only' : 'Absent Only'}
            </p>
          </div>

          {/* Student Attendance Table */}
          {reportData.attendance && reportData.attendance.length > 0 && (
            <div>
              <h5 style={{ marginBottom: '15px', color: '#495057' }}>
                👥 Student Attendance
              </h5>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#e9ecef' }}>
                      <th style={{ textAlign: 'left', borderBottom: '2px solid #dee2e6', padding: '12px 8px', fontWeight: 'bold' }}>
                        Student Number
                      </th>
                      <th style={{ textAlign: 'left', borderBottom: '2px solid #dee2e6', padding: '12px 8px', fontWeight: 'bold' }}>
                        Name
                      </th>
                      <th style={{ textAlign: 'center', borderBottom: '2px solid #dee2e6', padding: '12px 8px', fontWeight: 'bold' }}>
                        Status
                      </th>
                      {reportData.attendance[0]?.score !== undefined && (
                        <th style={{ textAlign: 'center', borderBottom: '2px solid #dee2e6', padding: '12px 8px', fontWeight: 'bold' }}>
                          Score
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.attendance.map((row, index) => (
                      <tr key={row.student_number} style={{ backgroundColor: index % 2 === 0 ? '#f8f9fa' : 'white' }}>
                        <td style={{ padding: '10px 8px', borderBottom: '1px solid #dee2e6' }}>
                          {row.student_number}
                        </td>
                        <td style={{ padding: '10px 8px', borderBottom: '1px solid #dee2e6' }}>
                          {row.name}
                        </td>
                        <td style={{ padding: '10px 8px', borderBottom: '1px solid #dee2e6', textAlign: 'center' }}>
                          <span style={{
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            backgroundColor: row.attended ? '#d4edda' : '#f8d7da',
                            color: row.attended ? '#155724' : '#721c24'
                          }}>
                            {row.attended ? '✅ Present' : '❌ Absent'}
                          </span>
                        </td>
                        {row.score !== undefined && (
                          <td style={{ padding: '10px 8px', borderBottom: '1px solid #dee2e6', textAlign: 'center' }}>
                            <span style={{
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '12px',
                              fontWeight: 'bold',
                              backgroundColor: row.score >= 80 ? '#d4edda' : row.score >= 60 ? '#fff3cd' : '#f8d7da',
                              color: row.score >= 80 ? '#155724' : row.score >= 60 ? '#856404' : '#721c24'
                            }}>
                              {row.score}%
                            </span>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Poor Attendance Section */}
      {showPoorAttendance && poorAttendanceData && (
        <div style={{ 
          backgroundColor: 'white', 
          padding: '20px', 
          borderRadius: '8px', 
          border: '1px solid #dee2e6',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          marginTop: '20px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h4 style={{ margin: 0, color: '#dc3545' }}>📉 Poor Attendance Report</h4>
            <button 
              onClick={() => setShowPoorAttendance(false)}
              style={{ 
                padding: '8px 16px', 
                backgroundColor: '#6c757d', 
                color: 'white', 
                border: 'none', 
                borderRadius: '4px', 
                cursor: 'pointer' 
              }}
            >
              ✕ Close
            </button>
          </div>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '15px', 
            marginBottom: '20px',
            padding: '15px',
            backgroundColor: '#f8d7da',
            borderRadius: '6px'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#dc3545' }}>
                {poorAttendanceData.count}
              </div>
              <div style={{ fontSize: '14px', color: '#721c24' }}>Poor Attendance</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#007bff' }}>
                {poorAttendanceData.total_activities}
              </div>
              <div style={{ fontSize: '14px', color: '#721c24' }}>Total Activities</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ffc107' }}>
                &lt;65%
              </div>
              <div style={{ fontSize: '14px', color: '#721c24' }}>Threshold</div>
            </div>
          </div>

          {poorAttendanceData.poor_attendance_students.length > 0 ? (
            <div>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                  Email Message:
                </label>
                <textarea
                  value={emailMessage}
                  onChange={(e) => setEmailMessage(e.target.value)}
                  style={{ 
                    width: '100%', 
                    padding: '10px', 
                    border: '1px solid #ccc', 
                    borderRadius: '4px',
                    minHeight: '80px',
                    resize: 'vertical'
                  }}
                  placeholder="Enter your email message..."
                />
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#e9ecef' }}>
                      <th style={{ textAlign: 'left', borderBottom: '2px solid #dee2e6', padding: '12px 8px', fontWeight: 'bold' }}>
                        Select
                      </th>
                      <th style={{ textAlign: 'left', borderBottom: '2px solid #dee2e6', padding: '12px 8px', fontWeight: 'bold' }}>
                        Student
                      </th>
                      <th style={{ textAlign: 'center', borderBottom: '2px solid #dee2e6', padding: '12px 8px', fontWeight: 'bold' }}>
                        Completed
                      </th>
                      <th style={{ textAlign: 'center', borderBottom: '2px solid #dee2e6', padding: '12px 8px', fontWeight: 'bold' }}>
                        Attendance Rate
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {poorAttendanceData.poor_attendance_students.map((student, index) => (
                      <tr key={student.student_number} style={{ backgroundColor: index % 2 === 0 ? '#f8f9fa' : 'white' }}>
                        <td style={{ padding: '10px 8px', borderBottom: '1px solid #dee2e6', textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={selectedStudents.some(s => s.student_number === student.student_number)}
                            onChange={() => toggleStudentSelection(student)}
                          />
                        </td>
                        <td style={{ padding: '10px 8px', borderBottom: '1px solid #dee2e6' }}>
                          <div>
                            <div style={{ fontWeight: 'bold' }}>{student.name}</div>
                            <div style={{ fontSize: '12px', color: '#666' }}>{student.email}</div>
                          </div>
                        </td>
                        <td style={{ padding: '10px 8px', borderBottom: '1px solid #dee2e6', textAlign: 'center' }}>
                          {student.completed_activities}/{student.total_activities}
                        </td>
                        <td style={{ padding: '10px 8px', borderBottom: '1px solid #dee2e6', textAlign: 'center' }}>
                          <span style={{
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            backgroundColor: '#f8d7da',
                            color: '#721c24'
                          }}>
                            {student.attendance_rate}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ marginTop: '20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                <button 
                  onClick={handleSendEmailReminder}
                  disabled={selectedStudents.length === 0}
                  style={{ 
                    padding: '10px 20px', 
                    backgroundColor: selectedStudents.length > 0 ? '#dc3545' : '#6c757d', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: '4px', 
                    cursor: selectedStudents.length > 0 ? 'pointer' : 'not-allowed',
                    fontWeight: 'bold'
                  }}
                >
                  📧 Send Email to {selectedStudents.length} Student{selectedStudents.length !== 1 ? 's' : ''}
                </button>
                <button 
                  onClick={() => setSelectedStudents(poorAttendanceData.poor_attendance_students)}
                  style={{ 
                    padding: '10px 20px', 
                    backgroundColor: '#007bff', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: '4px', 
                    cursor: 'pointer',
                    fontWeight: 'bold'
                  }}
                >
                  Select All
                </button>
                <button 
                  onClick={() => setSelectedStudents([])}
                  style={{ 
                    padding: '10px 20px', 
                    backgroundColor: '#6c757d', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: '4px', 
                    cursor: 'pointer',
                    fontWeight: 'bold'
                  }}
                >
                  Clear Selection
                </button>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px', color: '#28a745' }}>
              <h5>🎉 Great News!</h5>
              <p>All students have good attendance records!</p>
            </div>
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
        {user?.user_type === 'student' && (
          <button 
            onClick={() => setActiveTab('completed')}
            style={buttonStyle}
          >
            ✅ My Completed Activities
          </button>
        )}
        {user?.user_type === 'lecturer' && (
          <button 
            onClick={() => setActiveTab('reports')}
            style={buttonStyle}
          >
            📊 Reports
          </button>
        )}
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
      </div>

      {/* Tab Content */}
      <div style={contentStyle}>
        {activeTab === 'overview' && renderOverviewTab()}
        {activeTab === 'students' && renderStudentsTab()}
        {activeTab === 'completed' && user?.user_type === 'student' && (
          <CompletedActivities 
            studentNumber={user.student_number} 
            courseCode={courseCode} 
          />
        )}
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
        {activeTab === 'badges' && (
          <Badges courseCode={courseCode} />
        )}
      </div>
    </div>
  );
}

export default CourseDetails;