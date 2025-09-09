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
('user_006', 'alice_johnson', 'alice.johnson@student.edu', 'hashed_password_6', 'student', 'STU2024004'),
('user_007', 'charlie_brown', 'charlie.brown@student.edu', 'hashed_password_7', 'student', 'STU2024005'),
('user_008', 'diana_prince', 'diana.prince@student.edu', 'hashed_password_8', 'student', 'STU2024006'),
('user_009', 'eve_adams', 'eve.adams@student.edu', 'hashed_password_9', 'student', 'STU2024007'),
('user_010', 'frank_miller', 'frank.miller@student.edu', 'hashed_password_10', 'student', 'STU2024008'),
('user_011', 'grace_lee', 'grace.lee@student.edu', 'hashed_password_11', 'student', 'STU2024009'),
('user_012', 'henry_davis', 'henry.davis@student.edu', 'hashed_password_12', 'student', 'STU2024010'),
('user_013', 'ivy_wong', 'ivy.wong@student.edu', 'hashed_password_13', 'student', 'STU2024011'),
('user_014', 'jack_taylor', 'jack.taylor@student.edu', 'hashed_password_14', 'student', 'STU2024012'),
('user_015', 'kate_moore', 'kate.moore@student.edu', 'hashed_password_15', 'student', 'STU2024013'),
('user_016', 'liam_clark', 'liam.clark@student.edu', 'hashed_password_16', 'student', 'STU2024014'),
('user_017', 'mia_rodriguez', 'mia.rodriguez@student.edu', 'hashed_password_17', 'student', 'STU2024015'),
('user_018', 'noah_white', 'noah.white@student.edu', 'hashed_password_18', 'student', 'STU2024016'),
('user_019', 'olivia_garcia', 'olivia.garcia@student.edu', 'hashed_password_19', 'student', 'STU2024017'),
('user_020', 'peter_martinez', 'peter.martinez@student.edu', 'hashed_password_20', 'student', 'STU2024018'),
('user_021', 'quinn_anderson', 'quinn.anderson@student.edu', 'hashed_password_21', 'student', 'STU2024019'),
('user_022', 'rachel_thomas', 'rachel.thomas@student.edu', 'hashed_password_22', 'student', 'STU2024020'),
('user_023', 'samuel_jackson', 'samuel.jackson@student.edu', 'hashed_password_23', 'student', 'STU2024021'),
('user_024', 'taylor_white', 'taylor.white@student.edu', 'hashed_password_24', 'student', 'STU2024022'),
('user_025', 'una_harris', 'una.harris@student.edu', 'hashed_password_25', 'student', 'STU2024023'),
('user_026', 'victor_martin', 'victor.martin@student.edu', 'hashed_password_26', 'student', 'STU2024024'),
('user_027', 'wendy_thompson', 'wendy.thompson@student.edu', 'hashed_password_27', 'student', 'STU2024025'),
('user_028', 'xavier_garcia', 'xavier.garcia@student.edu', 'hashed_password_28', 'student', 'STU2024026'),
('user_029', 'yolanda_martinez', 'yolanda.martinez@student.edu', 'hashed_password_29', 'student', 'STU2024027'),
('user_030', 'zachary_robinson', 'zachary.robinson@student.edu', 'hashed_password_30', 'student', 'STU2024028'),
('user_031', 'amanda_clark', 'amanda.clark@student.edu', 'hashed_password_31', 'student', 'STU2024029'),
('user_032', 'benjamin_rodriguez', 'benjamin.rodriguez@student.edu', 'hashed_password_32', 'student', 'STU2024030'),
('user_033', 'catherine_lewis', 'catherine.lewis@student.edu', 'hashed_password_33', 'student', 'STU2024031'),
('user_034', 'daniel_lee', 'daniel.lee@student.edu', 'hashed_password_34', 'student', 'STU2024032'),
('user_035', 'elena_walker', 'elena.walker@student.edu', 'hashed_password_35', 'student', 'STU2024033'),
('user_036', 'felix_hall', 'felix.hall@student.edu', 'hashed_password_36', 'student', 'STU2024034'),
('user_037', 'gabriella_allen', 'gabriella.allen@student.edu', 'hashed_password_37', 'student', 'STU2024035'),
('user_038', 'harrison_young', 'harrison.young@student.edu', 'hashed_password_38', 'student', 'STU2024036'),
('user_039', 'isabella_king', 'isabella.king@student.edu', 'hashed_password_39', 'student', 'STU2024037'),
('user_040', 'jameson_wright', 'jameson.wright@student.edu', 'hashed_password_40', 'student', 'STU2024038'),
('user_041', 'katherine_lopez', 'katherine.lopez@student.edu', 'hashed_password_41', 'student', 'STU2024039'),
('user_042', 'lucas_hill', 'lucas.hill@student.edu', 'hashed_password_42', 'student', 'STU2024040');

-- Insert sample courses
INSERT INTO courses (course_code, course_name, lecturer_id) VALUES 
('CS101', 'Introduction to Python Programming', 'LEC001'),
('WEB201', 'Web Development Fundamentals', 'LEC002'),
('DATA301', 'Database Systems', 'LEC001');

-- Insert course enrollments (many-to-many relationship)
INSERT INTO enrollments (enrollment_id, student_number, course_code, year_of_degree) VALUES 
-- CS101 - Introduction to Python Programming (30 students)
('ENR001', 'STU2024001', 'CS101', 2),
('ENR002', 'STU2024002', 'CS101', 1),
('ENR003', 'STU2024003', 'CS101', 3),
('ENR004', 'STU2024004', 'CS101', 1),
('ENR005', 'STU2024005', 'CS101', 2),
('ENR006', 'STU2024006', 'CS101', 1),
('ENR007', 'STU2024007', 'CS101', 3),
('ENR008', 'STU2024008', 'CS101', 2),
('ENR009', 'STU2024009', 'CS101', 1),
('ENR010', 'STU2024010', 'CS101', 2),
('ENR011', 'STU2024011', 'CS101', 3),
('ENR012', 'STU2024012', 'CS101', 1),
('ENR013', 'STU2024013', 'CS101', 2),
('ENR014', 'STU2024014', 'CS101', 3),
('ENR015', 'STU2024015', 'CS101', 1),
('ENR016', 'STU2024016', 'CS101', 2),
('ENR017', 'STU2024017', 'CS101', 3),
('ENR018', 'STU2024018', 'CS101', 1),
('ENR019', 'STU2024019', 'CS101', 2),
('ENR020', 'STU2024020', 'CS101', 3),
('ENR021', 'STU2024021', 'CS101', 1),
('ENR022', 'STU2024022', 'CS101', 2),
('ENR023', 'STU2024023', 'CS101', 3),
('ENR024', 'STU2024024', 'CS101', 1),
('ENR025', 'STU2024025', 'CS101', 2),
('ENR026', 'STU2024026', 'CS101', 3),
('ENR027', 'STU2024027', 'CS101', 1),
('ENR028', 'STU2024028', 'CS101', 2),
('ENR029', 'STU2024029', 'CS101', 3),
('ENR030', 'STU2024030', 'CS101', 1),

-- WEB201 - Web Development Fundamentals (5 students)
('ENR031', 'STU2024001', 'WEB201', 2),
('ENR032', 'STU2024031', 'WEB201', 1),
('ENR033', 'STU2024032', 'WEB201', 2),
('ENR034', 'STU2024033', 'WEB201', 1),
('ENR035', 'STU2024034', 'WEB201', 3),

-- DATA301 - Database Systems (5 students)
('ENR036', 'STU2024002', 'DATA301', 1),
('ENR037', 'STU2024035', 'DATA301', 2),
('ENR038', 'STU2024036', 'DATA301', 3),
('ENR039', 'STU2024037', 'DATA301', 2),
('ENR040', 'STU2024038', 'DATA301', 1);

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
-- CS101 Quiz Questions
('Q001', 'ACT003', 'What is a variable in Python?', 'multiple_choice', 'A container for storing data values'),
('Q002', 'ACT003', 'Which data type is used for whole numbers?', 'multiple_choice', 'int'),
('Q003', 'ACT003', 'What is the output of print(2 + 3 * 4)?', 'multiple_choice', '14'),
('Q004', 'ACT003', 'How do you create a list in Python?', 'multiple_choice', 'Using square brackets []'),
('Q005', 'ACT003', 'What is the correct way to comment in Python?', 'multiple_choice', '# This is a comment'),

-- DATA301 Quiz Questions
('Q006', 'ACT004', 'What does SQL stand for?', 'text', 'Structured Query Language'),
('Q007', 'ACT004', 'Which command is used to retrieve data?', 'multiple_choice', 'SELECT'),
('Q008', 'ACT004', 'What is a primary key?', 'multiple_choice', 'A unique identifier for each row'),
('Q009', 'ACT004', 'Which SQL command is used to update data?', 'multiple_choice', 'UPDATE'),
('Q010', 'ACT004', 'What does JOIN do in SQL?', 'multiple_choice', 'Combines rows from two or more tables'),
('Q011', 'ACT004', 'Which data type stores text?', 'multiple_choice', 'VARCHAR'),
('Q012', 'ACT004', 'What is normalization?', 'text', 'The process of organizing data to reduce redundancy'),
('Q013', 'ACT004', 'Which constraint ensures data integrity?', 'multiple_choice', 'FOREIGN KEY');

-- Insert sample attendance records
INSERT INTO attendance (student_number, activity_id, completed_at, student_response, score) VALUES 
-- CS101 Activities - Game (ACT001)
('STU2024001', 'ACT001', '2024-01-15 10:15:00', 'Completed Python challenge', 85),
('STU2024002', 'ACT001', '2024-01-15 10:20:00', 'Completed Python challenge', 92),
('STU2024003', 'ACT001', '2024-01-15 10:25:00', 'Completed Python challenge', 78),
('STU2024004', 'ACT001', '2024-01-15 10:30:00', 'Completed Python challenge', 88),
('STU2024005', 'ACT001', '2024-01-15 10:35:00', 'Completed Python challenge', 90),
('STU2024006', 'ACT001', '2024-01-15 10:40:00', 'Completed Python challenge', 82),
('STU2024007', 'ACT001', '2024-01-15 10:45:00', 'Completed Python challenge', 85),
('STU2024008', 'ACT001', '2024-01-15 10:50:00', 'Completed Python challenge', 87),
('STU2024009', 'ACT001', '2024-01-15 10:55:00', 'Completed Python challenge', 91),
('STU2024010', 'ACT001', '2024-01-15 11:00:00', 'Completed Python challenge', 89),
('STU2024011', 'ACT001', '2024-01-15 11:05:00', 'Completed Python challenge', 83),
('STU2024012', 'ACT001', '2024-01-15 11:10:00', 'Completed Python challenge', 86),
('STU2024013', 'ACT001', '2024-01-15 11:15:00', 'Completed Python challenge', 88),
('STU2024014', 'ACT001', '2024-01-15 11:20:00', 'Completed Python challenge', 84),
('STU2024015', 'ACT001', '2024-01-15 11:25:00', 'Completed Python challenge', 90),

-- CS101 Activities - Quiz (ACT003)
('STU2024001', 'ACT003', '2024-01-17 09:25:00', 'Quiz completed', 80),
('STU2024002', 'ACT003', '2024-01-17 09:30:00', 'Quiz completed', 90),
('STU2024003', 'ACT003', '2024-01-17 09:35:00', 'Quiz completed', 75),
('STU2024004', 'ACT003', '2024-01-17 09:40:00', 'Quiz completed', 85),
('STU2024005', 'ACT003', '2024-01-17 09:45:00', 'Quiz completed', 88),
('STU2024006', 'ACT003', '2024-01-17 09:50:00', 'Quiz completed', 82),
('STU2024007', 'ACT003', '2024-01-17 09:55:00', 'Quiz completed', 86),
('STU2024008', 'ACT003', '2024-01-17 10:00:00', 'Quiz completed', 89),
('STU2024009', 'ACT003', '2024-01-17 10:05:00', 'Quiz completed', 92),
('STU2024010', 'ACT003', '2024-01-17 10:10:00', 'Quiz completed', 87),
('STU2024011', 'ACT003', '2024-01-17 10:15:00', 'Quiz completed', 84),
('STU2024012', 'ACT003', '2024-01-17 10:20:00', 'Quiz completed', 88),
('STU2024013', 'ACT003', '2024-01-17 10:25:00', 'Quiz completed', 91),
('STU2024014', 'ACT003', '2024-01-17 10:30:00', 'Quiz completed', 83),
('STU2024015', 'ACT003', '2024-01-17 10:35:00', 'Quiz completed', 90),

-- WEB201 Activities
('STU2024001', 'ACT002', '2024-01-16 14:15:00', 'Completed HTML game', 82),
('STU2024031', 'ACT002', '2024-01-16 14:20:00', 'Completed HTML game', 95),
('STU2024032', 'ACT002', '2024-01-16 14:25:00', 'Completed HTML game', 88),
('STU2024033', 'ACT002', '2024-01-16 14:30:00', 'Completed HTML game', 90),
('STU2024034', 'ACT002', '2024-01-16 14:35:00', 'Completed HTML game', 85),

-- DATA301 Activities
('STU2024002', 'ACT004', '2024-01-18 11:15:00', 'Quiz completed', 88),
('STU2024035', 'ACT004', '2024-01-18 11:20:00', 'Quiz completed', 95),
('STU2024036', 'ACT004', '2024-01-18 11:25:00', 'Quiz completed', 82),
('STU2024037', 'ACT004', '2024-01-18 11:30:00', 'Quiz completed', 90),
('STU2024038', 'ACT004', '2024-01-18 11:35:00', 'Quiz completed', 87);

-- Insert sample leaderboard entries
-- CHANGED: Column name rank_position -> rank to match schema
INSERT INTO leaderboards (leader_id, course_code, rank, student_number, total_score, activities_completed) VALUES 
-- CS101 Leaderboard (Top 10 students)
('LEAD001', 'CS101', 1, 'STU2024009', 183, 2),
('LEAD002', 'CS101', 2, 'STU2024015', 180, 2),
('LEAD003', 'CS101', 3, 'STU2024002', 182, 2),
('LEAD004', 'CS101', 4, 'STU2024005', 178, 2),
('LEAD005', 'CS101', 5, 'STU2024008', 176, 2),
('LEAD006', 'CS101', 6, 'STU2024013', 179, 2),
('LEAD007', 'CS101', 7, 'STU2024010', 176, 2),
('LEAD008', 'CS101', 8, 'STU2024004', 173, 2),
('LEAD009', 'CS101', 9, 'STU2024012', 174, 2),
('LEAD010', 'CS101', 10, 'STU2024001', 165, 2),

-- WEB201 Leaderboard
('LEAD011', 'WEB201', 1, 'STU2024031', 95, 1),
('LEAD012', 'WEB201', 2, 'STU2024033', 90, 1),
('LEAD013', 'WEB201', 3, 'STU2024032', 88, 1),
('LEAD014', 'WEB201', 4, 'STU2024034', 85, 1),
('LEAD015', 'WEB201', 5, 'STU2024001', 82, 1),

-- DATA301 Leaderboard
('LEAD016', 'DATA301', 1, 'STU2024035', 95, 1),
('LEAD017', 'DATA301', 2, 'STU2024037', 90, 1),
('LEAD018', 'DATA301', 3, 'STU2024002', 88, 1),
('LEAD019', 'DATA301', 4, 'STU2024038', 87, 1),
('LEAD020', 'DATA301', 5, 'STU2024036', 82, 1);

-- Insert sample reports
-- CHANGED: Add activity_id to link a report to an activity per diagram relationship
INSERT INTO reports (report_id, activity_id, date_of_report) VALUES 
('REP001', 'ACT003', '2024-01-19 12:00:00'),
('REP002', 'ACT001', '2024-01-20 09:00:00');