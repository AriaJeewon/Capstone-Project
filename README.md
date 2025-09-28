# Course Engagement System

A learning platform designed to increase student participation and track progress through interactive activities, virtual gardens, and achievement badges.

## Overview

The Course Engagement System is a web-based platform that combines traditional educational activities (quizzes and games) with gamification elements to increase lecture attendance and motivate student participation. Students complete activities to earn progress in their virtual garden and unlock weekly achievement badges.

## Features

### For Students
- **Interactive Activities**: Complete quizzes and word unscramble games
- **Virtual Garden**: Watch plants grow as you complete weekly activities (4+ activities = grown plant)
- **Weekly Badge System**: Earn achievement badges that reset every Monday
- **Progress Tracking**: Visual progress bars and completion statistics
- **Real-time Feedback**: Immediate scoring and result viewing

### For Lecturers
- **Activity Creation**: Create quizzes with multiple choice/text questions and word games
- **Student Management**: View enrolled students and track their progress
- **Comprehensive Reports**: Generate attendance, performance, and engagement reports
- **Activity Management**: Edit activities, reopen submissions, and recalculate scores

### Gamification Elements
- **Garden Visualization**: 3×4 grid layout showing chronological plant growth
- **Weekly Badges**: 10 different achievement categories including motivational "comeback" badges
- **Progress Tracking**: Visual indicators for weekly activity completion

## Technology Stack

### Backend
- **Framework**: Flask (Python)
- **Database**: SQLite with comprehensive schema
- **Authentication**: Simple username/password system
- **API**: RESTful endpoints with CORS support

### Frontend
- **Framework**: React.js
- **Styling**: Inline styles with CSS classes
- **Authentication**: Context-based user management
- **Responsive**: Mobile-friendly design

## Installation & Setup

### Prerequisites
- Python 3.8+
- Node.js 14+
- npm

### GitLab Link
https://gitlab.cs.uct.ac.za/csc3003-capstone/ces_project

### Backend Setup
1. Navigate to the backend directory:
   ```
   cd backend
   ```

2. Install Python dependencies:
   ```
   pip install flask flask-cors sqlite3 bcrypt
   ```

3. Initialize the database:
   ```
   python app.py
   ```
   This will automatically create the database schema and insert test data.

4. The backend will run on `http://localhost:5000`

### Frontend Setup
1. Navigate to the frontend directory:
   ```
   cd frontend
   ```

2. Install Node.js dependencies:
   ```
   npm install
   ```

3. Start the development server:
   ```
   npm start
   ```

4. The frontend will run on `http://localhost:3000`


## Usage

### Test Accounts
The system includes pre-configured test accounts:

**Lecturer Account:**
- Username: `dr_smith`
- Password: `hashed_password_1`

**Student Account:**
- Username: `john_doe`
- Password: `hashed_password_3`

### Student Workflow
1. Log in with student credentials
2. Navigate to course details
3. Complete available activities (quizzes/games)
4. Check garden progress (3+ activities per week = plant growth)
5. View earned badges in the Badges tab

### Lecturer Workflow
1. Log in with lecturer credentials
2. View course dashboard with student statistics
3. Create new activities using the activity creation tools
4. Generate reports for attendance and performance analysis
5. Manage existing activities (edit, reopen, recalculate scores)