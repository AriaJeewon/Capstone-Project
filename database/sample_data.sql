-- Sample data based on the class diagram structure

-- Insert sample lecturers (User → Lecturer inheritance)
INSERT INTO users (user_id, user_name, user_email, user_password, user_type, lecturer_id) VALUES 
('user_001', 'dr_smith', 'sarah.smith@university.edu', 'hashed_password_1', 'lecturer', 'LEC001'),
('user_002', 'prof_jones', 'michael.jones@university.edu', 'hashed_password_2', 'lecturer', 'LEC002');

-- Insert sample students (User → Student inheritance)
-- CHANGED: Removed year_of_degree from users; this belongs to enrollments
INSERT INTO users (user_id, user_name, user_email, user_password, user_type, student_number) VALUES 
('user_003', 'john_doe', 'john.doe@student.edu', 'hashed_password_3', 'student', 'STU2024001'),
('user_004', 'jane_smith', 'jane.smith@student.edu', 'hashed_password_4', 'student', 'STU2024002'),
('user_005', 'bob_wilson', 'bob.wilson@student.edu', 'hashed_password_5', 'student', 'STU2024003');

-- Insert sample courses
INSERT INTO courses (course_code, course_name, lecturer_id) VALUES 
('CS101', 'Introduction to Python Programming', 'LEC001'),
('WEB201', 'Web Development Fundamentals', 'LEC002'),
('DATA301', 'Database Systems', 'LEC001');

-- Insert course enrollments (many-to-many relationship)
INSERT INTO enrollments (enrollment_id, student_number, course_code, year_of_degree) VALUES 
('ENR001', 'STU2024001', 'CS101', 2),
('ENR002', 'STU2024002', 'CS101', 1),
('ENR003', 'STU2024003', 'CS101', 3),
('ENR004', 'STU2024001', 'WEB201', 2),
('ENR005', 'STU2024002', 'DATA301', 1);

-- Insert sample games (Activity → Game inheritance)
INSERT INTO activities (activity_id, course_code, activity_type, game_number, game_name, random_password, date_of_activity, activity_completed) VALUES 
('ACT001', 'CS101', 'game', 'GAME001', 'Python Basics Challenge', 123456, '2024-01-15 10:00:00', TRUE),
('ACT002', 'WEB201', 'game', 'GAME002', 'HTML Tag Memory Game', 789012, '2024-01-16 14:00:00', FALSE);

-- Insert sample quizzes (Activity → Quiz inheritance)
INSERT INTO activities (activity_id, course_code, activity_type, quiz_number, quiz_name, number_of_questions, quiz_random_password, date_of_activity, activity_completed) VALUES 
('ACT003', 'CS101', 'quiz', 'QUIZ001', 'Variables and Data Types', 5, 345678, '2024-01-17 09:00:00', TRUE),
('ACT004', 'DATA301', 'quiz', 'QUIZ002', 'SQL Fundamentals', 8, 901234, '2024-01-18 11:00:00', FALSE);

-- Insert sample questions for quizzes
INSERT INTO questions (quest_id, activity_id, quest_text, quest_type, correct_answer) VALUES 
('Q001', 'ACT003', 'What is a variable in Python?', 'multiple_choice', 'A container for storing data values'),
('Q002', 'ACT003', 'Which data type is used for whole numbers?', 'multiple_choice', 'int'),
('Q003', 'ACT004', 'What does SQL stand for?', 'text', 'Structured Query Language'),
('Q004', 'ACT004', 'Which command is used to retrieve data?', 'multiple_choice', 'SELECT');

-- Insert sample attendance records
INSERT INTO attendance (student_number, activity_id, completed_at, student_response, score) VALUES 
('STU2024001', 'ACT001', '2024-01-15 10:15:00', 'Completed Python challenge', 85),
('STU2024002', 'ACT001', '2024-01-15 10:20:00', 'Completed Python challenge', 92),
('STU2024001', 'ACT003', '2024-01-17 09:25:00', 'Quiz completed', 80);

-- Insert sample leaderboard entries
-- CHANGED: Column name rank_position -> rank to match schema
INSERT INTO leaderboards (leader_id, course_code, rank, student_number, total_score, activities_completed) VALUES 
('LEAD001', 'CS101', 1, 'STU2024002', 92, 1),
('LEAD002', 'CS101', 2, 'STU2024001', 85, 2),
('LEAD003', 'CS101', 3, 'STU2024003', 0, 0);

-- Insert sample reports
-- CHANGED: Add activity_id to link a report to an activity per diagram relationship
INSERT INTO reports (report_id, activity_id, date_of_report) VALUES 
('REP001', 'ACT003', '2024-01-19 12:00:00'),
('REP002', 'ACT001', '2024-01-20 09:00:00');