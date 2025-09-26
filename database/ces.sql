-- Course Engagement System Database Schema

PRAGMA foreign_keys = ON;

-- Users table: Implements User, Lecturer, and Student classes using inheritance
-- Uses single-table inheritance with user_type field
CREATE TABLE IF NOT EXISTS users (
    user_id TEXT PRIMARY KEY,  
    user_name TEXT NOT NULL UNIQUE, 
    user_email TEXT NOT NULL UNIQUE,  
    user_password TEXT NOT NULL,  
    user_type TEXT NOT NULL CHECK (user_type IN ('lecturer', 'student')),  -- Inheritance discriminator
    
    -- Lecturer-specific fields (NULL for students)
    lecturer_id TEXT UNIQUE,  
    
    -- Student-specific fields (NULL for lecturers)  
    student_number TEXT UNIQUE,
    -- It belongs to the Enrollment entity (see enrollments.year_of_degree)
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- If user is a lecturer => lecturer_id must be set and student_number must be NULL
    -- If user is a student  => student_number must be set and lecturer_id must be NULL
    CHECK (
        (user_type = 'lecturer' AND lecturer_id IS NOT NULL AND student_number IS NULL)
        OR
        (user_type = 'student' AND student_number IS NOT NULL AND lecturer_id IS NULL)
    )
);

-- Courses table: Implements Courses class from diagram
CREATE TABLE IF NOT EXISTS courses (
    course_code TEXT PRIMARY KEY, 
    course_name TEXT NOT NULL, 
    lecturer_id TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (lecturer_id) REFERENCES users(lecturer_id)
);

CREATE TRIGGER IF NOT EXISTS enforce_courses_lecturer_is_lecturer
    BEFORE INSERT ON courses
    BEGIN
        SELECT CASE
            WHEN NOT EXISTS (
                SELECT 1 FROM users u
                WHERE u.lecturer_id = NEW.lecturer_id AND u.user_type = 'lecturer'
            ) THEN RAISE(ABORT, 'courses.lecturer_id must reference a lecturer user')
        END;
    END;

-- Enrollments table: Implements the "enrolled in" relationship from diagram
-- Many-to-many relationship between students and courses
CREATE TABLE IF NOT EXISTS enrollments (
    enrollment_id TEXT PRIMARY KEY, 
    student_number TEXT NOT NULL,
    course_code TEXT NOT NULL,
    year_of_degree INTEGER, 
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_number) REFERENCES users(student_number),
    FOREIGN KEY (course_code) REFERENCES courses(course_code),
    UNIQUE(student_number, course_code)
);

CREATE TRIGGER IF NOT EXISTS enforce_enrollments_student_is_student
    BEFORE INSERT ON enrollments
    BEGIN
        SELECT CASE
            WHEN NOT EXISTS (
                SELECT 1 FROM users u
                WHERE u.student_number = NEW.student_number AND u.user_type = 'student'
            ) THEN RAISE(ABORT, 'enrollments.student_number must reference a student user')
        END;
    END;

-- Activities table: Implements Activity, Game, and Quiz classes using inheritance
-- Uses single-table inheritance with activity_type field
CREATE TABLE IF NOT EXISTS activities (
    activity_id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    course_code TEXT NOT NULL,
    activity_type TEXT NOT NULL CHECK (activity_type IN ('game', 'quiz')),  -- Inheritance discriminator
    date_of_activity DATETIME,
    activity_completed BOOLEAN DEFAULT FALSE,
    
    -- Game-specific fields (NULL for quizzes)
    game_number TEXT,
    game_name TEXT,
    random_password INTEGER,
    
    -- Quiz-specific fields (NULL for games)
    quiz_number TEXT,   
    quiz_name TEXT,
    number_of_questions INTEGER,
    quiz_random_password INTEGER,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (course_code) REFERENCES courses(course_code)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_game_number
ON activities(game_number)
WHERE game_number IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_quiz_number
ON activities(quiz_number)
WHERE quiz_number IS NOT NULL;

-- Questions table: Implements Questions class from diagram
-- Related to Quiz activities only
CREATE TABLE IF NOT EXISTS questions (
    quest_id TEXT PRIMARY KEY, 
    activity_id TEXT NOT NULL, 
    quest_text TEXT NOT NULL,
    quest_type TEXT,  
    correct_answer TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (activity_id) REFERENCES activities(activity_id)
);

-- Attendance/Participation table: Tracks student activity completion
-- Based on completeActivity() method in Student class from diagram
CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_number TEXT NOT NULL,
    activity_id TEXT NOT NULL,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    student_response TEXT,  -- For storing quiz answers or game responses
    score INTEGER,  -- For quiz scores
    FOREIGN KEY (student_number) REFERENCES users(student_number),
    FOREIGN KEY (activity_id) REFERENCES activities(activity_id),
    UNIQUE(student_number, activity_id)
);

-- Reports table: Implements Reports class from diagram  
CREATE TABLE IF NOT EXISTS reports (
    report_id TEXT PRIMARY KEY, 
    activity_id TEXT,  -- Optional; if provided must reference activities
    date_of_report DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (activity_id) REFERENCES activities(activity_id)
);

CREATE TABLE IF NOT EXISTS garden_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_code TEXT NOT NULL,
    activities_needed_per_week INTEGER DEFAULT 3,
    seed_types TEXT DEFAULT 'Bonsai,Cactus,Chilli,Daisies,Orchid,Roses',  -- Comma-separated list
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (course_code) REFERENCES courses(course_code)
);

-- Weekly garden progress table (for persistent tracking)
CREATE TABLE IF NOT EXISTS garden_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_number TEXT NOT NULL,
    course_code TEXT NOT NULL,
    week_start DATE NOT NULL,
    week_end DATE NOT NULL,
    seed_type TEXT,
    activities_completed INTEGER DEFAULT 0,
    activities_needed INTEGER DEFAULT 3,
    plant_grown BOOLEAN DEFAULT FALSE,
    plant_position_x INTEGER,
    plant_position_y INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_number) REFERENCES users(student_number),
    FOREIGN KEY (course_code) REFERENCES courses(course_code),
    UNIQUE(student_number, course_code, week_start)
);

-- Garden plants table (for positioned plants in garden)
CREATE TABLE IF NOT EXISTS garden_plants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_number TEXT NOT NULL,
    course_code TEXT NOT NULL,
    plant_type TEXT NOT NULL,
    position_x INTEGER NOT NULL,
    position_y INTEGER NOT NULL,
    week_earned DATE NOT NULL,
    is_grown BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_number) REFERENCES users(student_number),
    FOREIGN KEY (course_code) REFERENCES courses(course_code)
);

-- Weekly badges system tables
CREATE TABLE IF NOT EXISTS weekly_badges (
    badge_id TEXT PRIMARY KEY,
    badge_name TEXT NOT NULL,
    badge_description TEXT NOT NULL,
    badge_criteria TEXT NOT NULL,
    badge_icon TEXT,
    badge_category TEXT DEFAULT 'weekly',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Weekly badge progress tracking
CREATE TABLE IF NOT EXISTS weekly_badge_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_number TEXT NOT NULL,
    course_code TEXT NOT NULL,
    badge_id TEXT NOT NULL,
    week_start DATE NOT NULL,
    week_end DATE NOT NULL,
    progress_value INTEGER DEFAULT 0,
    target_value INTEGER NOT NULL,
    is_earned BOOLEAN DEFAULT FALSE,
    earned_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_number) REFERENCES users(student_number),
    FOREIGN KEY (course_code) REFERENCES courses(course_code),
    FOREIGN KEY (badge_id) REFERENCES weekly_badges(badge_id),
    UNIQUE(student_number, course_code, badge_id, week_start)
);

-- Student badge achievements (historical record)
CREATE TABLE IF NOT EXISTS student_badge_achievements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_number TEXT NOT NULL,
    course_code TEXT NOT NULL,
    badge_id TEXT NOT NULL,
    week_start DATE NOT NULL,
    week_end DATE NOT NULL,
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_number) REFERENCES users(student_number),
    FOREIGN KEY (course_code) REFERENCES courses(course_code),
    FOREIGN KEY (badge_id) REFERENCES weekly_badges(badge_id),
    UNIQUE(student_number, course_code, badge_id, week_start)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_garden_progress_student_course ON garden_progress(student_number, course_code);
CREATE INDEX IF NOT EXISTS idx_garden_progress_week ON garden_progress(week_start);
CREATE INDEX IF NOT EXISTS idx_garden_plants_student_course ON garden_plants(student_number, course_code);
CREATE INDEX IF NOT EXISTS idx_weekly_badge_progress_student_course ON weekly_badge_progress(student_number, course_code);
CREATE INDEX IF NOT EXISTS idx_weekly_badge_progress_week ON weekly_badge_progress(week_start);
CREATE INDEX IF NOT EXISTS idx_student_badge_achievements_student_course ON student_badge_achievements(student_number, course_code);
CREATE INDEX IF NOT EXISTS idx_users_type ON users(user_type);
CREATE INDEX IF NOT EXISTS idx_users_student_number ON users(student_number);
CREATE INDEX IF NOT EXISTS idx_users_lecturer_id ON users(lecturer_id);
CREATE INDEX IF NOT EXISTS idx_activities_type ON activities(activity_type);
CREATE INDEX IF NOT EXISTS idx_activities_course ON activities(course_code);
CREATE INDEX IF NOT EXISTS idx_attendance_student ON attendance(student_number);
CREATE INDEX IF NOT EXISTS idx_attendance_activity ON attendance(activity_id);

-- Create views to make querying easier (matches the class methods from diagram)

-- View for Lecturers only (implements Lecturer class)
CREATE VIEW IF NOT EXISTS lecturers AS
SELECT user_id, user_name, user_email, lecturer_id, created_at
FROM users 
WHERE user_type = 'lecturer';

-- View for Students only (implements Student class)  
CREATE VIEW IF NOT EXISTS students AS
SELECT user_id, user_name, user_email, student_number, created_at
FROM users 
WHERE user_type = 'student';

-- View for Games only (implements Game class)
CREATE VIEW IF NOT EXISTS games AS
SELECT activity_id, course_code, game_number, game_name, random_password, 
       date_of_activity, activity_completed, created_at
FROM activities 
WHERE activity_type = 'game';

-- View for Quizzes only (implements Quiz class)
CREATE VIEW IF NOT EXISTS quizzes AS
SELECT activity_id, course_code, quiz_number, quiz_name, number_of_questions,
       quiz_random_password, date_of_activity, activity_completed, created_at
FROM activities 
WHERE activity_type = 'quiz';

-- Create a trigger to ensure questions only belong to quiz activities
-- This replaces the CHECK constraint we couldn't use
CREATE TRIGGER IF NOT EXISTS enforce_questions_quiz_only
    BEFORE INSERT ON questions
    BEGIN
        SELECT CASE
            WHEN (SELECT activity_type FROM activities WHERE activity_id = NEW.activity_id) != 'quiz'
            THEN RAISE(ABORT, 'Questions can only be added to quiz activities')
        END;
    END;