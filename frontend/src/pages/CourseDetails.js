// CourseDetails: Course hub with role-aware tabs (Overview, Students, Activities,
// Reports for lecturers; Activities, Badges, Garden for students). Provides
// analytics and reporting utilities and wires up activity creation/management.

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import LecturerTools from '../components/LecturerTools';
import StudentTools from '../components/StudentTools';
import Badges from '../components/Badges';
import CompletedActivities from '../components/CompletedActivities';
import Garden from '../components/Garden';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Week definitions for 2025
const WEEK_DEFINITIONS = [
  { week: 1, startDate: '2025-07-28', endDate: '2025-08-01', label: 'Week 1 (28 Jul - 1 Aug)' },
  { week: 2, startDate: '2025-08-04', endDate: '2025-08-08', label: 'Week 2 (4 Aug - 8 Aug)' },
  { week: 3, startDate: '2025-08-11', endDate: '2025-08-15', label: 'Week 3 (11 Aug - 15 Aug)' },
  { week: 4, startDate: '2025-08-18', endDate: '2025-08-22', label: 'Week 4 (18 Aug - 22 Aug)' },
  { week: 5, startDate: '2025-08-25', endDate: '2025-08-29', label: 'Week 5 (25 Aug - 29 Aug)' },
  { week: 6, startDate: '2025-09-01', endDate: '2025-09-05', label: 'Week 6 (1 Sep - 5 Sep)' },
  { week: 7, startDate: '2025-09-15', endDate: '2025-09-19', label: 'Week 7 (15 Sep - 19 Sep)' },
  { week: 8, startDate: '2025-09-22', endDate: '2025-09-26', label: 'Week 8 (22 Sep - 26 Sep)' },
  { week: 9, startDate: '2025-09-29', endDate: '2025-10-03', label: 'Week 9 (29 Sep - 3 Oct)' },
  { week: 10, startDate: '2025-10-06', endDate: '2025-10-10', label: 'Week 10 (6 Oct - 10 Oct)' },
  { week: 11, startDate: '2025-10-13', endDate: '2025-10-17', label: 'Week 11 (13 Oct - 17 Oct)' },
  { week: 12, startDate: '2025-10-20', endDate: '2025-10-25', label: 'Week 12 (20 Oct - 25 Oct)' }
];

// Reports Section Component: encapsulates daily/weekly attendance analytics,
// at-risk listing, and batch email helper.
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
  const [selectedWeek, setSelectedWeek] = useState('');
  const [weeklyChartData, setWeeklyChartData] = useState(null);
  const [showChart, setShowChart] = useState(false);
  const [currentDayIndex, setCurrentDayIndex] = useState(0);
  const [availableDays, setAvailableDays] = useState([]);

  useEffect(() => {
    // Fetch activities for the course to populate the dropdown
    axios.get(`http://localhost:5000/api/activities/course/${courseCode}`)
      .then(res => setActivities(res.data.activities || []))
      .catch(() => setActivities([]));
  }, [courseCode]);

  // Build weekly time-series for attended vs not attended counts
  const generateWeeklyChartData = async (weekData) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/reports/daily-attendance?course_code=${courseCode}&start_date=${weekData.startDate}&end_date=${weekData.endDate}`);
      const data = res.data;
      
      console.log('API Response:', data);
      console.log('Daily attendance keys:', Object.keys(data.daily_attendance || {}));
      
      // Generate chart data for all days in the week
      const chartData = [];
      const startDate = new Date(weekData.startDate);
      const endDate = new Date(weekData.endDate);
      
      for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0];
        
        // Find matching day data by checking if any key starts with our date
        let dayData = null;
        for (const key in data.daily_attendance || {}) {
          if (key.startsWith(dateStr)) {
            dayData = data.daily_attendance[key];
            break;
          }
        }
        
        console.log(`Checking date ${dateStr}:`, dayData);
        
        // Calculate attended and not attended counts
        let attended = 0;
        let total = 0;
        
        if (dayData && dayData.student_attendance) {
          total = Object.keys(dayData.student_attendance).length;
          attended = Object.values(dayData.student_attendance).filter(student => student.attended_any).length;
        }
        
        chartData.push({
          date: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
          attended: attended,
          notAttended: total - attended,
          total: total
        });
      }
      
      console.log('Chart data:', chartData);
      setWeeklyChartData(chartData);
      setShowChart(true);
    } catch (err) {
      console.error('Error generating weekly chart data:', err);
      setWeeklyChartData([]);
      setShowChart(true);
    }
  };

  // Generate weekly report and render line chart
  const handleGenerateReport = async () => {
    if (!courseCode || !selectedWeek) {
      alert('⚠️ Please select a week before generating reports!');
      return;
    }
    setReportLoading(true);
    setReportData(null);
    setDailyReportData(null);
    setShowDailyReport(false);
    setShowChart(false);
    
    const weekData = WEEK_DEFINITIONS.find(w => w.week.toString() === selectedWeek);
    if (weekData) {
      await generateWeeklyChartData(weekData);
    }
    
    setReportLoading(false);
  };

  // Generate day-by-day report table for the selected week
  const handleGenerateDailyReport = async () => {
    if (!courseCode || !selectedWeek) {
      alert('Please select a week for daily report');
      return;
    }
    setReportLoading(true);
    setDailyReportData(null);
    setShowDailyReport(false);
    
    const weekData = WEEK_DEFINITIONS.find(w => w.week.toString() === selectedWeek);
    if (weekData) {
      try {
        const res = await axios.get(`http://localhost:5000/api/reports/daily-attendance?course_code=${courseCode}&start_date=${weekData.startDate}&end_date=${weekData.endDate}`);
        setDailyReportData(res.data);
        setShowDailyReport(true);
        
        // Generate available days for navigation
        const days = [];
        const startDate = new Date(weekData.startDate);
        const endDate = new Date(weekData.endDate);
        
        for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
          const dateStr = d.toISOString().split('T')[0];
          days.push({
            date: dateStr,
            displayDate: d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
          });
        }
        setAvailableDays(days);
        setCurrentDayIndex(0);
      } catch (err) {
        setDailyReportData({ error: err.response?.data?.error || 'Failed to load daily report' });
        setShowDailyReport(true);
      }
    }
    setReportLoading(false);
  };

  const goToPreviousDay = () => {
    if (currentDayIndex > 0) {
      setCurrentDayIndex(currentDayIndex - 1);
    }
  };

  const goToNextDay = () => {
    if (currentDayIndex < availableDays.length - 1) {
      setCurrentDayIndex(currentDayIndex + 1);
    }
  };

  // Filter students by attendance status for the current day
  const getFilteredStudents = () => {
    if (!dailyReportData?.students) return [];
    
    return dailyReportData.students.filter(student => {
      const studentNum = student.student_number;
      const currentDate = availableDays[currentDayIndex]?.date;
      
      // Find matching day data by checking if any key starts with our date
      let dayData = null;
      for (const key in dailyReportData.daily_attendance || {}) {
        if (key.startsWith(currentDate)) {
          dayData = dailyReportData.daily_attendance[key];
          break;
        }
      }
      
      const studentData = dayData?.student_attendance?.[studentNum];
      const attended = studentData?.attended_any || false;
      
      if (statusFilter === 'present') return attended;
      if (statusFilter === 'absent') return !attended;
      return true;
    });
  };

  // Fetch top scorer for a selected activity (quiz)
  const handleTopScorer = async () => {
    if (!reportActivity) return;
    try {
      const res = await axios.get(`http://localhost:5000/api/reports/top-scorer?activity_id=${encodeURIComponent(reportActivity)}`);
      setTopScorer(res.data.top);
    } catch (err) {
      setTopScorer(null);
    }
  };

  // Load students below attendance threshold for this course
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

  // Queue emails to selected at-risk students via backend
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
      <div style={{ 
        background: 'linear-gradient(135deg, #74cc00, #5ba300)', 
        color: 'white', 
        padding: '25px', 
        borderRadius: '10px', 
        marginBottom: '25px', 
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)' 
      }}>
        <h2 style={{ 
          margin: '0 0 10px 0', 
          fontSize: '28px', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '10px', 
          justifyContent: 'center' 
        }}>
          📊 Course Reports
        </h2>
        <p style={{ margin: 0, opacity: 0.9, fontSize: '16px', textAlign: 'center' }}>
          Generate attendance reports and analytics for {courseCode}
        </p>
      </div>

      <div style={{ backgroundColor: 'white', border: '1px solid #ddd', borderRadius: 8, padding: 16, marginBottom: 16 }}>
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <h4 style={{ margin: '0 0 20px 0', color: '#344776' }}>Attendance Report</h4>
          
          {/* Filters */}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'center', marginBottom: 20, flexWrap: 'wrap' }}>
            <label style={{ color: '#344776' }}>Status:</label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: 6, borderRadius: 6, border: '1px solid #ccc' }}>
              <option value="all">All</option>
              <option value="present">Present</option>
              <option value="absent">Absent</option>
            </select>
            <label style={{ color: '#344776' }}>Week:</label>
            <select value={selectedWeek} onChange={(e) => setSelectedWeek(e.target.value)} style={{ padding: 6, borderRadius: 6, border: '1px solid #ccc' }}>
              <option value="">Select Week</option>
              {WEEK_DEFINITIONS.map(week => (
                <option key={week.week} value={week.week}>{week.label}</option>
              ))}
            </select>
          </div>
          
          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={handleGenerateReport} style={{ padding: '10px 16px', backgroundColor: '#ff5050', color: 'white', border: 'none', borderRadius: 6, fontSize: '14px', fontWeight: 'bold' }}>Generate Reports</button>
            <button onClick={handleGenerateDailyReport} style={{ padding: '10px 16px', backgroundColor: '#13a3a4', color: 'white', border: 'none', borderRadius: 6, fontSize: '14px', fontWeight: 'bold' }}>Daily Breakdown</button>
            <button onClick={handleAtRisk} style={{ padding: '10px 16px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: 6, fontSize: '14px', fontWeight: 'bold' }}>At-Risk (&lt;60%)</button>
          </div>
        </div>
        {reportLoading && <p>Loading report...</p>}
        
        {/* Weekly Line Chart */}
        {showChart && weeklyChartData && (
          <div style={{ marginTop: 20, backgroundColor: 'white', border: '1px solid #ddd', borderRadius: 8, padding: 16, position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h4 style={{ margin: 0, color: '#344776' }}>Weekly Attendance Chart</h4>
              <button 
                onClick={() => setShowChart(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '20px',
                  cursor: 'pointer',
                  color: '#666',
                  padding: '4px 8px',
                  borderRadius: '4px'
                }}
                title="Close Chart"
              >
                ✕
              </button>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={weeklyChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="attended" 
                  stroke="#28a745" 
                  strokeWidth={2}
                  dot={{ fill: '#28a745', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                  name="Attended"
                />
                <Line 
                  type="monotone" 
                  dataKey="notAttended" 
                  stroke="#dc3545" 
                  strokeWidth={2}
                  dot={{ fill: '#dc3545', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                  name="Not Attended"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
        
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
      {showDailyReport && dailyReportData && availableDays.length > 0 && (
        <div style={{ marginTop: 20, backgroundColor: 'white', border: '1px solid #ddd', borderRadius: 8, padding: 16, position: 'relative' }}>
          {/* Header with Close Button */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h4 style={{ margin: 0, color: '#344776' }}>Daily Attendance Breakdown</h4>
            <button 
              onClick={() => setShowDailyReport(false)}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '20px',
                cursor: 'pointer',
                color: '#666',
                padding: '4px 8px',
                borderRadius: '4px'
              }}
              title="Close Daily Breakdown"
            >
              ✕
            </button>
          </div>
          
          {/* Day Navigation Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <button 
              onClick={goToPreviousDay}
              disabled={currentDayIndex === 0}
              style={{
                padding: '8px 12px',
                backgroundColor: currentDayIndex === 0 ? '#ccc' : '#ff5050',
                color: 'white',
                border: 'none',
                borderRadius: 6,
                cursor: currentDayIndex === 0 ? 'not-allowed' : 'pointer',
                fontSize: '14px'
              }}
            >
              ← Previous Day
            </button>
            
            <div style={{ textAlign: 'center' }}>
              <h4 style={{ margin: '0 0 5px 0', color: '#344776' }}>
                {availableDays[currentDayIndex]?.displayDate}
              </h4>
              <div style={{ fontSize: '14px', color: '#666' }}>
                Day {currentDayIndex + 1} of {availableDays.length}
              </div>
            </div>
            
            <button 
              onClick={goToNextDay}
              disabled={currentDayIndex === availableDays.length - 1}
              style={{
                padding: '8px 12px',
                backgroundColor: currentDayIndex === availableDays.length - 1 ? '#ccc' : '#ff5050',
                color: 'white',
                border: 'none',
                borderRadius: 6,
                cursor: currentDayIndex === availableDays.length - 1 ? 'not-allowed' : 'pointer',
                fontSize: '14px'
              }}
            >
              Next Day →
            </button>
          </div>
          {dailyReportData.error ? (
            <p style={{ color: '#b00' }}>{dailyReportData.error}</p>
          ) : dailyReportData.students && dailyReportData.daily_attendance ? (
            <div>
              {/* Filter Status Indicator */}
              <div style={{ marginBottom: 15, padding: 10, backgroundColor: '#f8f9fa', borderRadius: 6, border: '1px solid #dee2e6' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong>Filter Applied:</strong> {statusFilter === 'all' ? 'All Students' : statusFilter === 'present' ? 'Present Only' : 'Absent Only'}
                  </div>
                  <div style={{ fontSize: '14px', color: '#666' }}>
                    Showing {getFilteredStudents().length} of {dailyReportData.students.length} students
                  </div>
                </div>
              </div>
              
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: 10, backgroundColor: '#e9ecef' }}>Student</th>
                      <th style={{ textAlign: 'center', borderBottom: '1px solid #ccc', padding: 10, backgroundColor: '#e9ecef' }}>Attendance</th>
                      <th style={{ textAlign: 'center', borderBottom: '1px solid #ccc', padding: 10, backgroundColor: '#e9ecef' }}>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getFilteredStudents().map(student => {
                      const studentNum = student.student_number;
                      const currentDate = availableDays[currentDayIndex]?.date;
                      
                      // Find matching day data by checking if any key starts with our date
                      let dayData = null;
                      for (const key in dailyReportData.daily_attendance || {}) {
                        if (key.startsWith(currentDate)) {
                          dayData = dailyReportData.daily_attendance[key];
                          break;
                        }
                      }
                      
                      const studentData = dayData?.student_attendance?.[studentNum];
                      
                      return (
                        <tr key={studentNum}>
                          <td style={{ padding: 10, borderBottom: '1px solid #eee' }}>
                            <div style={{ fontWeight: 'bold' }}>{student.name}</div>
                            <div style={{ fontSize: '12px', color: '#666' }}>{student.student_number}</div>
                          </td>
                          <td style={{ padding: 10, borderBottom: '1px solid #eee', textAlign: 'center' }}>
                            <div style={{
                              fontSize: '24px',
                              color: studentData?.attended_any ? '#28a745' : '#dc3545'
                            }}>
                              {studentData?.attended_any ? '✅' : '❌'}
                            </div>
                          </td>
                          <td style={{ padding: 10, borderBottom: '1px solid #eee', textAlign: 'center' }}>
                            {studentData?.attended_activities?.length > 0 ? (
                              <div style={{ fontSize: '12px', color: '#666' }}>
                                {studentData.attended_activities.map(act => (
                                  <div key={act.activity_id} style={{ marginBottom: '2px' }}>
                                    {act.type === 'quiz' ? '📝' : '🎮'} {act.name.substring(0, 20)}...
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <span style={{ color: '#999' }}>No activities</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <p>No data available for the selected week.</p>
          )}
        </div>
      )}

      {topScorer && (
        <div style={{ marginTop: 12 }}>
          <p><strong>Top scorer:</strong> {topScorer.name} ({topScorer.student_number}) with score {topScorer.score}</p>
        </div>
      )}

      {/* At-Risk Panel */}
      {atRisk && atRisk.length > 0 && (
        <div style={{ marginTop: 20, backgroundColor: 'white', border: '1px solid #ddd', borderRadius: 8, padding: 16, position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h4 style={{ margin: 0, color: '#344776' }}>At-Risk Students (&lt; 60% attendance)</h4>
            <button 
              onClick={() => setAtRisk(null)}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '20px',
                cursor: 'pointer',
                color: '#666',
                padding: '4px 8px',
                borderRadius: '4px'
              }}
              title="Close At-Risk Section"
            >
              ✕
            </button>
          </div>
          {atRisk.length > 0 && (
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

// CourseDetails main component: loads course, stats, and role-aware tools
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
  const [courseStats, setCourseStats] = useState(null);
  const [studentAttendance, setStudentAttendance] = useState(null);
  const [studentSearchTerm, setStudentSearchTerm] = useState('');
  const [completedActivitiesCount, setCompletedActivitiesCount] = useState(0);

  // Derive course 12-week window from definitions used by reports
  const courseStartDate = WEEK_DEFINITIONS[0]?.startDate;
  const courseEndDate = WEEK_DEFINITIONS[WEEK_DEFINITIONS.length - 1]?.endDate;

  // Fetch completed activities count for students
  const fetchCompletedActivitiesCount = async () => {
    if (user?.user_type === 'student' && user?.student_number) {
      try {
        const response = await axios.get(`http://localhost:5000/api/students/${user.student_number}/completed-activities/${courseCode}`);
        const activities = response.data.completed_activities || [];
        setCompletedActivitiesCount(activities.length);
      } catch (error) {
        console.error('Error fetching completed activities count:', error);
        setCompletedActivitiesCount(0);
      }
    }
  };

  // Fetch activities count for lecturers
  const fetchActivitiesCount = async () => {
    if (user?.user_type === 'lecturer') {
      try {
        const response = await axios.get(`http://localhost:5000/api/activities/course/${courseCode}`);
        const activities = response.data.activities || [];
        // Update the courseData with the new activities count
        setCourseData(prev => ({
          ...prev,
          recent_activities: activities
        }));
      } catch (error) {
        console.error('Error fetching activities count:', error);
      }
    }
  };

  // Refresh both activities count and completed activities count
  const refreshActivitiesData = async () => {
    await fetchActivitiesCount();
    await fetchCompletedActivitiesCount();
  };

  // Fetch course details when component loads
  useEffect(() => {
    if (courseCode) {
      fetchCourseDetails();
      fetchCourseStatistics();
      fetchStudentAttendance();
      fetchCompletedActivitiesCount();
    }
  }, [courseCode, user]);

  // Refresh activities data when activities are created or completed
  const handleActivitiesChange = () => {
    refreshActivitiesData();
  };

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

  const fetchCourseStatistics = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/reports/course-statistics?course_code=${courseCode}`);
      setCourseStats(response.data);
    } catch (error) {
      console.error('Error fetching course statistics:', error);
      setCourseStats({
        average_attendance_percentage: 0,
        total_students: 0,
        total_activities: 0
      });
    }
  };

  const fetchStudentAttendance = async () => {
    if (user?.user_type === 'student' && user?.student_number) {
      try {
        const response = await axios.get(`http://localhost:5000/api/reports/student-overall-attendance?student_number=${user.student_number}`);
        // Find attendance for this specific course
        const courseAttendance = response.data.courses_attendance?.find(
          ca => ca.course_code === courseCode
        );
        setStudentAttendance(courseAttendance ? courseAttendance.attendance_percentage : 0);
      } catch (error) {
        console.error('Error fetching student attendance:', error);
        setStudentAttendance(0);
      }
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
    minWidth: '120px',
    transition: 'all 0.2s ease',
    borderBottom: '3px solid transparent'
  };

  const activeTabStyle = {
    ...tabStyle,
    backgroundColor: 'white',
    color: '#74cc00',
    fontWeight: 'bold',
    borderBottom: '3px solid #74cc00'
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
        {/* Only show Enrolled Students for lecturers */}
        {user?.user_type === 'lecturer' && (
          <div style={{
            padding: '20px',
            background: 'linear-gradient(135deg, #74cc00, #5ba300)',
            color: 'white',
            borderRadius: '10px',
            textAlign: 'center',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
          }}>
            <h4 style={{ color: 'white', margin: '0 0 10px 0' }}>🧑‍🎓 Enrolled Students</h4>
            <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
              {courseData.total_students}
            </p>
          </div>
        )}
        
        <div style={{
          padding: '20px',
          background: 'linear-gradient(135deg, #74cc00, #5ba300)',
          color: 'white',
          borderRadius: '10px',
          textAlign: 'center',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}>
          <h4 style={{ color: 'white', margin: '0 0 10px 0' }}>
            {user?.user_type === 'student' ? '✅ Completed Activities' : '🧩 Activities Created'}
          </h4>
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
            {user?.user_type === 'student' 
              ? completedActivitiesCount 
              : (courseData.recent_activities?.length || 0)
            }
          </p>
        </div>
        
        <div style={{
          padding: '20px',
          background: 'linear-gradient(135deg, #74cc00, #5ba300)',
          color: 'white',
          borderRadius: '10px',
          textAlign: 'center',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}>
          <h4 style={{ color: 'white', margin: '0 0 10px 0' }}>
            {user?.user_type === 'student' ? '🎓 My Attendance' : '🪜 Avg Attendance'}
          </h4>
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
            {user?.user_type === 'student' 
              ? (studentAttendance !== null ? `${studentAttendance}%` : '0%')
              : (courseStats ? `${courseStats.average_attendance_percentage}%` : '0%')
            }
          </p>
        </div>
      </div>

    </div>
  );

  // Render the students tab content
  const renderStudentsTab = () => (
    <div>
      {/* Students Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #74cc00, #5ba300)',
        color: 'white',
        padding: '25px',
        borderRadius: '10px',
        marginBottom: '25px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
      }}>
        <h2 style={{
          margin: '0 0 10px 0',
          fontSize: '28px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          justifyContent: 'center'
        }}>
          👥 Enrolled Students ({courseData.total_students})
        </h2>
        <p style={{
          margin: '0',
          opacity: '0.9',
          fontSize: '16px',
          fontWeight: 'bold'
        }}>
          View students enrolled in {courseData.course_code}
        </p>
      </div>

      {/* Search Bar for Lecturers */}
      {user?.user_type === 'lecturer' && (
        <div style={{ marginBottom: '20px' }}>
          <input
            type="text"
            placeholder="🔍 Search students by name, number, or year..."
            value={studentSearchTerm}
            onChange={(e) => setStudentSearchTerm(e.target.value)}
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
      )}

      {courseData.students && courseData.students.length > 0 ? (
        (() => {
          const filteredStudents = courseData.students.filter(student => {
            if (!studentSearchTerm || user?.user_type !== 'lecturer') return true;
            const searchLower = studentSearchTerm.toLowerCase();
            const studentName = (student.student_name || '').toLowerCase();
            const studentNumber = (student.student_number || '').toLowerCase();
            const yearOfStudy = (student.year_of_study || '').toString().toLowerCase();
            
            return studentName.includes(searchLower) || 
                   studentNumber.includes(searchLower) || 
                   yearOfStudy.includes(searchLower);
          });
          
          if (filteredStudents.length === 0 && studentSearchTerm && user?.user_type === 'lecturer') {
            return (
              <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                <h4>No students found</h4>
                <p>No students match your search criteria. Try a different search term.</p>
              </div>
            );
          }
          
          return (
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
          {filteredStudents.map((student, index) => (
            <div key={student.student_number} style={{
              display: 'grid',
              gridTemplateColumns: user?.user_type === 'lecturer' ? '1fr 1fr 1fr 100px' : '1fr 1fr 1fr',
              padding: '15px 20px',
              borderBottom: index < filteredStudents.length - 1 ? '1px solid #ddd' : 'none',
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
          );
        })()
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
            <h1 style={{ margin: '0 0 5px 0', color: 'rgb(46, 117, 12)' }}>
              {courseData.course_code}
            </h1>
            <h2 style={{ margin: '0 0 10px 0', color: 'rgb(86, 148, 56)' }}>
              {courseData.course_name}
            </h2>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div style={tabsStyle}>
        <div 
          style={{
            ...(activeTab === 'overview' ? activeTabStyle : tabStyle)
          }}
          onClick={() => setActiveTab('overview')}
          onMouseEnter={(e) => {
            if (activeTab !== 'overview') {
              e.target.style.backgroundColor = '#e8f5e8';
              e.target.style.color = '#28a745';
            }
          }}
          onMouseLeave={(e) => {
            if (activeTab !== 'overview') {
              e.target.style.backgroundColor = '#f8f9fa';
              e.target.style.color = '#666';
            }
          }}
        >
          Overview
        </div>
        <div 
          style={{
            ...(activeTab === 'students' ? activeTabStyle : tabStyle),
            ':hover': {
              backgroundColor: activeTab === 'students' ? 'white' : '#e8f5e8',
              color: activeTab === 'students' ? '#74cc00' : '#28a745'
            }
          }}
          onClick={() => setActiveTab('students')}
          onMouseEnter={(e) => {
            if (activeTab !== 'students') {
              e.target.style.backgroundColor = '#e8f5e8';
              e.target.style.color = '#28a745';
            }
          }}
          onMouseLeave={(e) => {
            if (activeTab !== 'students') {
              e.target.style.backgroundColor = '#f8f9fa';
              e.target.style.color = '#666';
            }
          }}
        >
          Students ({courseData.total_students})
        </div>
        
        {user?.user_type === 'lecturer' ? (
          <>
            <div 
              style={{
                ...(activeTab === 'activities' ? activeTabStyle : tabStyle)
              }}
              onClick={() => setActiveTab('activities')}
              onMouseEnter={(e) => {
                if (activeTab !== 'activities') {
                  e.target.style.backgroundColor = '#e8f5e8';
                  e.target.style.color = '#28a745';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'activities') {
                  e.target.style.backgroundColor = '#f8f9fa';
                  e.target.style.color = '#666';
                }
              }}
            >
              Activities
            </div>
            <div 
              style={{
                ...(activeTab === 'reports' ? activeTabStyle : tabStyle)
              }}
              onClick={() => {
                setActiveTab('reports');
                setShowReports(true);
              }}
              onMouseEnter={(e) => {
                if (activeTab !== 'reports') {
                  e.target.style.backgroundColor = '#e8f5e8';
                  e.target.style.color = '#28a745';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'reports') {
                  e.target.style.backgroundColor = '#f8f9fa';
                  e.target.style.color = '#666';
                }
              }}
            >
              Reports
            </div>
          </>
        ) : (
          <>
            <div 
              style={{
                ...(activeTab === 'activities' ? activeTabStyle : tabStyle)
              }}
              onClick={() => setActiveTab('activities')}
              onMouseEnter={(e) => {
                if (activeTab !== 'activities') {
                  e.target.style.backgroundColor = '#e8f5e8';
                  e.target.style.color = '#28a745';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'activities') {
                  e.target.style.backgroundColor = '#f8f9fa';
                  e.target.style.color = '#666';
                }
              }}
            >
              Activities
            </div>
            <div 
              style={{
                ...(activeTab === 'badges' ? activeTabStyle : tabStyle)
              }}
              onClick={() => setActiveTab('badges')}
              onMouseEnter={(e) => {
                if (activeTab !== 'badges') {
                  e.target.style.backgroundColor = '#e8f5e8';
                  e.target.style.color = '#28a745';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'badges') {
                  e.target.style.backgroundColor = '#f8f9fa';
                  e.target.style.color = '#666';
                }
              }}
            >
              Badges
            </div>
            <div 
              style={{
                ...(activeTab === 'garden' ? activeTabStyle : tabStyle)
              }}
              onClick={() => setActiveTab('garden')}
              onMouseEnter={(e) => {
                if (activeTab !== 'garden') {
                  e.target.style.backgroundColor = '#e8f5e8';
                  e.target.style.color = '#28a745';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== 'garden') {
                  e.target.style.backgroundColor = '#f8f9fa';
                  e.target.style.color = '#666';
                }
              }}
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
              {/* LecturerTools component now handles the create/manage functionality internally */}
              <LecturerTools courseCode={courseCode} onActivitiesChange={handleActivitiesChange} />
            </div>
          ) : (
            <div>
              {/* StudentTools component now handles the activities/completed functionality internally */}
              <StudentTools courseCode={courseCode} onActivitiesChange={handleActivitiesChange} />
            </div>
          )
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
          <Garden 
            courseCode={courseCode}
            courseStartDate={courseStartDate}
            courseEndDate={courseEndDate}
          />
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