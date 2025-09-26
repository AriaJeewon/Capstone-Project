// src/pages/CourseManagement.js
// Container page that toggles between the course list and a selected course's
// details view. The actual fetching/rendering is delegated to child pages.

import React, { useState } from 'react';
import CourseList from '../components/CourseList';
import CourseDetails from './CourseDetails';

function CourseManagement() {
  const [currentView, setCurrentView] = useState('list'); // 'list' or 'details'
  const [selectedCourse, setSelectedCourse] = useState(null);

  // Handle when user clicks on a course to view details
  const handleCourseSelect = (course) => {
    console.log('Selecting course for details:', course);
    setSelectedCourse(course);
    setCurrentView('details');
  };

  // Shortcut handler when user wants to create an activity from the list view
  const handleCreateActivity = (course) => {
    console.log('Creating activity for course:', course);
    // For now, just show an alert. In Step 8, this will open the activity creation form
    alert(`Creating activity for ${course.course_code}\n\nFeatures to implement in Step 8:\n• Choose activity type (Quiz/Game)\n• Set activity name and description\n• Generate random password\n• Set time limits\n• Configure questions (for quizzes)`);
  };

  // Handle going back to course list
  const handleBackToCourseList = () => {
    setCurrentView('list');
    setSelectedCourse(null);
  };

  return (
    <div>
      {currentView === 'list' && (
        <CourseList 
          onCourseSelect={handleCourseSelect}
          onCreateActivity={handleCreateActivity}
        />
      )}
      
      {currentView === 'details' && selectedCourse && (
        <CourseDetails 
          courseCode={selectedCourse.course_code}
          onBack={handleBackToCourseList}
        />
      )}
    </div>
  );
}

export default CourseManagement;