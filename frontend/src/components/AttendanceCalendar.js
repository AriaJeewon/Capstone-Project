import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AttendanceCalendar.css';

// Main component for displaying student attendance in a calendar format
function AttendanceCalendar({ studentNumber, courseCode }) {
  // State for storing attendance dates when student attended classes
  const [attendanceData, setAttendanceData] = useState([]);
  // State to track loading status while fetching data
  const [loading, setLoading] = useState(true);
  // State to track the currently displayed month in the calendar
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Effect hook to fetch attendance data when studentNumber, courseCode, or currentMonth changes
  useEffect(() => {
    fetchAttendanceData();
  }, [studentNumber, courseCode, currentMonth]);

  // Fetches attendance data from the API for the current month
  const fetchAttendanceData = async () => {
    // Skip fetching if required parameters are missing
    if (!studentNumber || !courseCode) return;
    
    setLoading(true);
    try {
      // Calculate the first and last day of the currently displayed month
      const year = currentMonth.getFullYear();
      const month = currentMonth.getMonth();
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);
      
      // Format dates for API request
      const startDate = firstDay.toISOString().split('T')[0];
      const endDate = lastDay.toISOString().split('T')[0];
      
      // API call to get attendance records for the specified date range
      const response = await axios.get(`http://localhost:5000/api/reports/attendance?course_code=${courseCode}&student_number=${studentNumber}&start_date=${startDate}&end_date=${endDate}`);
      
      // Process response to extract dates when student attended
      const attendedDates = new Set();
      if (response.data.attendance) {
        response.data.attendance.forEach(record => {
          if (record.attended) {
            // Extract date portion from timestamp and add to Set
            const date = new Date(record.completed_at).toISOString().split('T')[0];
            attendedDates.add(date);
          }
        });
      }
      
      // Convert Set to Array for state storage
      setAttendanceData(Array.from(attendedDates));
    } catch (error) {
      console.error('Error fetching attendance data:', error);
      setAttendanceData([]);
    }
    setLoading(false);
  };

  // Generates an array of day objects for the current month including empty leading/trailing days
  const getDaysInMonth = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days = [];
    
    // Add null placeholders for days before the first day of the month (to align calendar grid)
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Create day objects for each day in the month with attendance and today status
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateString = date.toISOString().split('T')[0];
      const isAttended = attendanceData.includes(dateString);
      const isToday = date.toDateString() === new Date().toDateString();
      
      days.push({
        day,
        date: dateString,
        isAttended,
        isToday
      });
    }
    
    return days;
  };

  // Handles month navigation (previous/next)
  const navigateMonth = (direction) => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev);
      newMonth.setMonth(prev.getMonth() + direction);
      return newMonth;
    });
  };

  // Arrays for displaying month and day names
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Loading state UI with spinner animation
  if (loading) {
    return (
      <div className="attendance-calendar">
        <div className="calendar-loading">
          <div className="spinner"></div>
          <p>Loading attendance...</p>
        </div>
      </div>
    );
  }

  // Get processed days array and current month/year for display
  const days = getDaysInMonth();
  const monthName = monthNames[currentMonth.getMonth()];
  const year = currentMonth.getFullYear();

  // Main calendar rendering
  return (
    <div className="attendance-calendar">
      {/* Calendar header with navigation buttons and month/year display */}
      <div className="calendar-header">
        <button 
          className="nav-button" 
          onClick={() => navigateMonth(-1)}
          disabled={loading}
        >
          ←
        </button>
        <h3 className="month-year">{monthName} {year}</h3>
        <button 
          className="nav-button" 
          onClick={() => navigateMonth(1)}
          disabled={loading}
        >
          →
        </button>
      </div>
      
      {/* Calendar grid with day headers and day cells */}
      <div className="calendar-grid">
        {/* Render day name headers (Sun, Mon, etc.) */}
        {dayNames.map(day => (
          <div key={day} className="day-header">{day}</div>
        ))}
        
        {/* Render each day cell with attendance status and today highlighting */}
        {days.map((dayData, index) => (
          <div 
            key={index} 
            className={`calendar-day ${dayData ? 'has-day' : 'empty-day'} ${dayData?.isAttended ? 'attended' : ''} ${dayData?.isToday ? 'today' : ''}`}
          >
            {dayData && (
              <>
                <span className="day-number">{dayData.day}</span>
                {/* Show checkmark if student attended on this day */}
                {dayData.isAttended && <span className="attendance-mark">✓</span>}
              </>
            )}
          </div>
        ))}
      </div>
      
      {/* Legend explaining the color coding used in the calendar */}
      <div className="calendar-legend">
        <div className="legend-item">
          <div className="legend-color attended"></div>
          <span>Attended</span>
        </div>
        <div className="legend-item">
          <div className="legend-color today"></div>
          <span>Today</span>
        </div>
        <div className="legend-item">
          <div className="legend-color"></div>
          <span>Not attended</span>
        </div>
      </div>
    </div>
  );
}

export default AttendanceCalendar;