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
('user_005', 'bob_wilson', 'bob.wilson@student.edu', 'hashed_password_5', 'student', 'STU2024003'),
('user_006', 'alice_ng', 'alice.ng@student.edu', 'hashed_password_6', 'student', 'STU2024004'),
('user_007', 'carlos_fern', 'carlos.fernandez@student.edu', 'hashed_password_7', 'student', 'STU2024005'),
('user_008', 'dina_khan', 'dina.khan@student.edu', 'hashed_password_8', 'student', 'STU2024006'),
('user_009', 'ethan_lee', 'ethan.lee@student.edu', 'hashed_password_9', 'student', 'STU2024007'),
('user_010', 'fatima_ali', 'fatima.ali@student.edu', 'hashed_password_10', 'student', 'STU2024008'),
('user_011', 'george_ivy', 'george.ivy@student.edu', 'hashed_password_11', 'student', 'STU2024009'),
('user_012', 'hana_park', 'hana.park@student.edu', 'hashed_password_12', 'student', 'STU2024010'),
('user_013', 'ivan_mora', 'ivan.morales@student.edu', 'hashed_password_13', 'student', 'STU2024011'),
('user_014', 'julia_ross', 'julia.ross@student.edu', 'hashed_password_14', 'student', 'STU2024012'),
('user_015', 'kevin_bao', 'kevin.bao@student.edu', 'hashed_password_15', 'student', 'STU2024013'),
('user_016', 'linda_chen', 'linda.chen@student.edu', 'hashed_password_16', 'student', 'STU2024014'),
('user_017', 'mario_rui', 'mario.ruiz@student.edu', 'hashed_password_17', 'student', 'STU2024015'),
('user_018', 'nora_said', 'nora.said@student.edu', 'hashed_password_18', 'student', 'STU2024016'),
('user_019', 'oliver_kim', 'oliver.kim@student.edu', 'hashed_password_19', 'student', 'STU2024017'),
('user_020', 'priya_das', 'priya.das@student.edu', 'hashed_password_20', 'student', 'STU2024018');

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
('ENR005', 'STU2024002', 'DATA301', 1),
('ENR006', 'STU2024004', 'CS101', 1),
('ENR007', 'STU2024005', 'CS101', 2),
('ENR008', 'STU2024006', 'CS101', 3),
('ENR009', 'STU2024007', 'WEB201', 1),
('ENR010', 'STU2024008', 'WEB201', 2),
('ENR011', 'STU2024009', 'DATA301', 3),
('ENR012', 'STU2024010', 'CS101', 1),
('ENR013', 'STU2024011', 'CS101', 2),
('ENR014', 'STU2024012', 'DATA301', 3),
('ENR015', 'STU2024013', 'WEB201', 1),
('ENR016', 'STU2024014', 'CS101', 2),
('ENR017', 'STU2024015', 'WEB201', 3),
('ENR018', 'STU2024016', 'DATA301', 1),
('ENR019', 'STU2024017', 'CS101', 2),
('ENR020', 'STU2024018', 'CS101', 3);

-- Insert sample games (Activity → Game inheritance)
INSERT INTO activities (activity_id, course_code, activity_type, game_number, game_name, random_password, date_of_activity, activity_completed) VALUES 
('ACT001', 'CS101', 'game', 'GAME001', 'Python Basics Challenge', 123456, '2024-01-15 10:00:00', TRUE),
('ACT002', 'WEB201', 'game', 'GAME002', 'HTML Tag Memory Game', 789012, '2024-01-16 14:00:00', FALSE);

-- Insert sample quizzes (Activity → Quiz inheritance)
INSERT INTO activities (activity_id, course_code, activity_type, quiz_number, quiz_name, number_of_questions, quiz_random_password, date_of_activity, activity_completed) VALUES 
('ACT003', 'CS101', 'quiz', 'QUIZ001', 'Variables and Data Types', 5, 345678, '2024-01-17 09:00:00', TRUE),
('ACT004', 'DATA301', 'quiz', 'QUIZ002', 'SQL Fundamentals', 8, 901234, '2024-01-18 11:00:00', FALSE),
('ACT005', 'CS101', 'quiz', 'QUIZ003', 'Control Flow Basics', 4, 112233, '2024-01-25 10:00:00', TRUE);

-- Insert sample questions for quizzes
INSERT INTO questions (quest_id, activity_id, quest_text, quest_type, correct_answer) VALUES 
('Q001', 'ACT003', 'What is a variable in Python?', 'multiple_choice', 'A container for storing data values'),
('Q002', 'ACT003', 'Which data type is used for whole numbers?', 'multiple_choice', 'int'),
('Q003', 'ACT004', 'What does SQL stand for?', 'text', 'Structured Query Language'),
('Q004', 'ACT004', 'Which command is used to retrieve data?', 'multiple_choice', 'SELECT'),
('Q005', 'ACT005', 'Which keyword starts a conditional?', 'multiple_choice', 'if'),
('Q006', 'ACT005', 'How do you write a loop over range(3)?', 'text', 'for i in range(3):');

-- Insert sample attendance records
INSERT INTO attendance (student_number, activity_id, completed_at, student_response, score) VALUES 
('STU2024001', 'ACT001', '2024-01-15 10:15:00', 'Completed Python challenge', 85),
('STU2024002', 'ACT001', '2024-01-15 10:20:00', 'Completed Python challenge', 92),
('STU2024001', 'ACT003', '2024-01-17 09:25:00', 'Quiz completed', 80),
('STU2024004', 'ACT001', '2024-01-15 10:30:00', 'Completed Python challenge', 70),
('STU2024005', 'ACT001', '2024-01-15 10:35:00', 'Completed Python challenge', 60),
('STU2024006', 'ACT001', '2024-01-15 10:40:00', 'Completed Python challenge', 95),
('STU2024010', 'ACT003', '2024-01-17 09:30:00', 'Quiz completed', 100),
('STU2024011', 'ACT003', '2024-01-17 09:31:00', 'Quiz completed', 50),
('STU2024012', 'ACT004', '2024-01-18 11:30:00', 'Quiz completed', 0),
('STU2024013', 'ACT002', '2024-01-16 14:10:00', 'HTML tag memory game', 0),
('STU2024002', 'ACT003', '2024-01-17 09:28:00', 'Quiz completed', 88),
('STU2024002', 'ACT005', CURRENT_TIMESTAMP, 'Quiz completed', 90),
('STU2024010', 'ACT005', '2024-01-25 10:20:00', 'Quiz completed', 85);

-- Insert sample weekly badges
INSERT INTO weekly_badges (badge_id, badge_name, badge_description, badge_criteria, badge_icon, badge_category) VALUES 
('weekly_attendance', 'Weekly Attendance Star', 'Complete all activities this week', 'Complete 3 or more activities this week', '⭐', 'weekly'),
('weekly_quiz_master', 'Weekly Quiz Master', 'Score 80% or higher on quizzes this week', 'Score 80% or higher on at least 2 quizzes this week', '🧠', 'weekly'),
('weekly_perfect_score', 'Perfect Score', 'Get 100% on any quiz this week', 'Score 100% on at least one quiz this week', '💯', 'weekly'),
('weekly_consistency', 'Consistency Champion', 'Complete activities on consecutive days', 'Complete activities on at least 3 different days this week', '📅', 'weekly'),
('weekly_explorer', 'Activity Explorer', 'Try both quizzes and games this week', 'Complete at least one quiz AND one game this week', '🔍', 'weekly'),
('weekly_improver', 'Improvement Star', 'Show improvement from last week', 'Complete more activities this week than last week', '📈', 'weekly'),
('we_missed_you', 'We Missed You', 'Come back this week and get a warm welcome badge', 'Return to class at least once this week after being absent', '💗', 'motivational'),
('comeback_camper', 'Comeback Camper', 'Two activities in a row starts your new streak!', 'Complete 2 activities back-to-back this week', '🔥', 'motivational'),
('fresh_start', 'Fresh Start', 'Join the next activity and claim your comeback! We got you.', 'Complete your first activity after a break', '🌱', 'motivational'),
('no_falling_behind', 'No Falling Behind', 'Hop back in—one session is all it takes to catch up!', 'Complete an activity to stay on track this week', '🛟', 'motivational');

-- Insert sample reports
-- CHANGED: Add activity_id to link a report to an activity per diagram relationship
INSERT INTO reports (report_id, activity_id, date_of_report) VALUES 
('REP001', 'ACT003', '2024-01-19 12:00:00'),
('REP002', 'ACT001', '2024-01-20 09:00:00');