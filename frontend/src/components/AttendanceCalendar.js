import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AttendanceCalendar.css';

function AttendanceCalendar({ studentNumber, courseCode }) {
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    fetchAttendanceData();
  }, [studentNumber, courseCode, currentMonth]);

  const fetchAttendanceData = async () => {
    if (!studentNumber || !courseCode) return;
    
    setLoading(true);
    try {
      // Get the first and last day of the current month
      const year = currentMonth.getFullYear();
      const month = currentMonth.getMonth();
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);
      
      const startDate = firstDay.toISOString().split('T')[0];
      const endDate = lastDay.toISOString().split('T')[0];
      
      const response = await axios.get(`http://localhost:5000/api/reports/attendance?course_code=${courseCode}&student_number=${studentNumber}&start_date=${startDate}&end_date=${endDate}`);
      
      // Process attendance data to get dates when student attended
      const attendedDates = new Set();
      if (response.data.attendance) {
        response.data.attendance.forEach(record => {
          if (record.attended) {
            // Extract date from completed_at timestamp
            const date = new Date(record.completed_at).toISOString().split('T')[0];
            attendedDates.add(date);
          }
        });
      }
      
      setAttendanceData(Array.from(attendedDates));
    } catch (error) {
      console.error('Error fetching attendance data:', error);
      setAttendanceData([]);
    }
    setLoading(false);
  };

  const getDaysInMonth = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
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

  const navigateMonth = (direction) => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev);
      newMonth.setMonth(prev.getMonth() + direction);
      return newMonth;
    });
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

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

  const days = getDaysInMonth();
  const monthName = monthNames[currentMonth.getMonth()];
  const year = currentMonth.getFullYear();

  return (
    <div className="attendance-calendar">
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
      
      <div className="calendar-grid">
        {dayNames.map(day => (
          <div key={day} className="day-header">{day}</div>
        ))}
        
        {days.map((dayData, index) => (
          <div 
            key={index} 
            className={`calendar-day ${dayData ? 'has-day' : 'empty-day'} ${dayData?.isAttended ? 'attended' : ''} ${dayData?.isToday ? 'today' : ''}`}
          >
            {dayData && (
              <>
                <span className="day-number">{dayData.day}</span>
                {dayData.isAttended && <span className="attendance-mark">✓</span>}
              </>
            )}
          </div>
        ))}
      </div>
      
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
