-- Test data for reports functionality
-- Activities and attendance for the defined weeks (July-October 2024)

-- Insert activities for Week 1 (28 July - 1 Aug 2024)
INSERT INTO activities (activity_id, course_code, activity_type, game_number, game_name, random_password, date_of_activity, activity_completed) VALUES 
('ACT_W1_001', 'CS101', 'game', 'GAME_W1_001', 'Python Variables Game', 111111, '2024-07-29 10:00:00', TRUE),
('ACT_W1_002', 'CS101', 'game', 'GAME_W1_002', 'Data Types Challenge', 222222, '2024-07-31 14:00:00', TRUE);

INSERT INTO activities (activity_id, course_code, activity_type, quiz_number, quiz_name, number_of_questions, quiz_random_password, date_of_activity, activity_completed) VALUES 
('ACT_W1_003', 'CS101', 'quiz', 'QUIZ_W1_001', 'Python Basics Quiz', 5, 333333, '2024-07-30 09:00:00', TRUE),
('ACT_W1_004', 'CS101', 'quiz', 'QUIZ_W1_002', 'Variables Quiz', 4, 444444, '2024-08-01 11:00:00', TRUE);

-- Insert activities for Week 2 (4 Aug - 8 Aug 2024)
INSERT INTO activities (activity_id, course_code, activity_type, game_number, game_name, random_password, date_of_activity, activity_completed) VALUES 
('ACT_W2_001', 'CS101', 'game', 'GAME_W2_001', 'Control Flow Game', 555555, '2024-08-05 10:00:00', TRUE),
('ACT_W2_002', 'CS101', 'game', 'GAME_W2_002', 'Loops Challenge', 666666, '2024-08-07 14:00:00', TRUE);

INSERT INTO activities (activity_id, course_code, activity_type, quiz_number, quiz_name, number_of_questions, quiz_random_password, date_of_activity, activity_completed) VALUES 
('ACT_W2_003', 'CS101', 'quiz', 'QUIZ_W2_001', 'Control Flow Quiz', 6, 777777, '2024-08-06 09:00:00', TRUE),
('ACT_W2_004', 'CS101', 'quiz', 'QUIZ_W2_002', 'Loops Quiz', 5, 888888, '2024-08-08 11:00:00', TRUE);

-- Insert activities for Week 3 (11 Aug - 15 Aug 2024)
INSERT INTO activities (activity_id, course_code, activity_type, game_number, game_name, random_password, date_of_activity, activity_completed) VALUES 
('ACT_W3_001', 'CS101', 'game', 'GAME_W3_001', 'Functions Game', 999999, '2024-08-12 10:00:00', TRUE),
('ACT_W3_002', 'CS101', 'game', 'GAME_W3_002', 'Parameters Challenge', 101010, '2024-08-14 14:00:00', TRUE);

INSERT INTO activities (activity_id, course_code, activity_type, quiz_number, quiz_name, number_of_questions, quiz_random_password, date_of_activity, activity_completed) VALUES 
('ACT_W3_003', 'CS101', 'quiz', 'QUIZ_W3_001', 'Functions Quiz', 7, 121212, '2024-08-13 09:00:00', TRUE),
('ACT_W3_004', 'CS101', 'quiz', 'QUIZ_W3_002', 'Parameters Quiz', 4, 131313, '2024-08-15 11:00:00', TRUE);

-- Insert attendance records for Week 1
INSERT INTO attendance (student_number, activity_id, completed_at, student_response, score) VALUES 
('STU2024001', 'ACT_W1_001', '2024-07-29 10:15:00', 'Completed Python Variables Game', 85),
('STU2024002', 'ACT_W1_001', '2024-07-29 10:20:00', 'Completed Python Variables Game', 92),
('STU2024004', 'ACT_W1_001', '2024-07-29 10:25:00', 'Completed Python Variables Game', 70),
('STU2024005', 'ACT_W1_001', '2024-07-29 10:30:00', 'Completed Python Variables Game', 60),
('STU2024006', 'ACT_W1_001', '2024-07-29 10:35:00', 'Completed Python Variables Game', 95),

('STU2024001', 'ACT_W1_003', '2024-07-30 09:15:00', 'Quiz completed', 80),
('STU2024002', 'ACT_W1_003', '2024-07-30 09:20:00', 'Quiz completed', 88),
('STU2024004', 'ACT_W1_003', '2024-07-30 09:25:00', 'Quiz completed', 75),
('STU2024005', 'ACT_W1_003', '2024-07-30 09:30:00', 'Quiz completed', 65),
('STU2024006', 'ACT_W1_003', '2024-07-30 09:35:00', 'Quiz completed', 90),

('STU2024001', 'ACT_W1_002', '2024-07-31 14:15:00', 'Data Types Challenge completed', 85),
('STU2024002', 'ACT_W1_002', '2024-07-31 14:20:00', 'Data Types Challenge completed', 90),
('STU2024004', 'ACT_W1_002', '2024-07-31 14:25:00', 'Data Types Challenge completed', 80),
('STU2024005', 'ACT_W1_002', '2024-07-31 14:30:00', 'Data Types Challenge completed', 70),

('STU2024001', 'ACT_W1_004', '2024-08-01 11:15:00', 'Variables Quiz completed', 85),
('STU2024002', 'ACT_W1_004', '2024-08-01 11:20:00', 'Variables Quiz completed', 95),
('STU2024004', 'ACT_W1_004', '2024-08-01 11:25:00', 'Variables Quiz completed', 80),
('STU2024005', 'ACT_W1_004', '2024-08-01 11:30:00', 'Variables Quiz completed', 75),
('STU2024006', 'ACT_W1_004', '2024-08-01 11:35:00', 'Variables Quiz completed', 100);

-- Insert attendance records for Week 2
INSERT INTO attendance (student_number, activity_id, completed_at, student_response, score) VALUES 
('STU2024001', 'ACT_W2_001', '2024-08-05 10:15:00', 'Control Flow Game completed', 80),
('STU2024002', 'ACT_W2_001', '2024-08-05 10:20:00', 'Control Flow Game completed', 85),
('STU2024004', 'ACT_W2_001', '2024-08-05 10:25:00', 'Control Flow Game completed', 75),
('STU2024005', 'ACT_W2_001', '2024-08-05 10:30:00', 'Control Flow Game completed', 70),

('STU2024001', 'ACT_W2_003', '2024-08-06 09:15:00', 'Control Flow Quiz completed', 85),
('STU2024002', 'ACT_W2_003', '2024-08-06 09:20:00', 'Control Flow Quiz completed', 90),
('STU2024004', 'ACT_W2_003', '2024-08-06 09:25:00', 'Control Flow Quiz completed', 80),
('STU2024005', 'ACT_W2_003', '2024-08-06 09:30:00', 'Control Flow Quiz completed', 75),
('STU2024006', 'ACT_W2_003', '2024-08-06 09:35:00', 'Control Flow Quiz completed', 95),

('STU2024001', 'ACT_W2_002', '2024-08-07 14:15:00', 'Loops Challenge completed', 80),
('STU2024002', 'ACT_W2_002', '2024-08-07 14:20:00', 'Loops Challenge completed', 85),
('STU2024004', 'ACT_W2_002', '2024-08-07 14:25:00', 'Loops Challenge completed', 75),

('STU2024001', 'ACT_W2_004', '2024-08-08 11:15:00', 'Loops Quiz completed', 85),
('STU2024002', 'ACT_W2_004', '2024-08-08 11:20:00', 'Loops Quiz completed', 90),
('STU2024004', 'ACT_W2_004', '2024-08-08 11:25:00', 'Loops Quiz completed', 80),
('STU2024005', 'ACT_W2_004', '2024-08-08 11:30:00', 'Loops Quiz completed', 75),
('STU2024006', 'ACT_W2_004', '2024-08-08 11:35:00', 'Loops Quiz completed', 100);

-- Insert attendance records for Week 3
INSERT INTO attendance (student_number, activity_id, completed_at, student_response, score) VALUES 
('STU2024001', 'ACT_W3_001', '2024-08-12 10:15:00', 'Functions Game completed', 85),
('STU2024002', 'ACT_W3_001', '2024-08-12 10:20:00', 'Functions Game completed', 90),
('STU2024004', 'ACT_W3_001', '2024-08-12 10:25:00', 'Functions Game completed', 80),
('STU2024005', 'ACT_W3_001', '2024-08-12 10:30:00', 'Functions Game completed', 75),

('STU2024001', 'ACT_W3_003', '2024-08-13 09:15:00', 'Functions Quiz completed', 85),
('STU2024002', 'ACT_W3_003', '2024-08-13 09:20:00', 'Functions Quiz completed', 90),
('STU2024004', 'ACT_W3_003', '2024-08-13 09:25:00', 'Functions Quiz completed', 80),
('STU2024005', 'ACT_W3_003', '2024-08-13 09:30:00', 'Functions Quiz completed', 75),
('STU2024006', 'ACT_W3_003', '2024-08-13 09:35:00', 'Functions Quiz completed', 95),

('STU2024001', 'ACT_W3_002', '2024-08-14 14:15:00', 'Parameters Challenge completed', 80),
('STU2024002', 'ACT_W3_002', '2024-08-14 14:20:00', 'Parameters Challenge completed', 85),
('STU2024004', 'ACT_W3_002', '2024-08-14 14:25:00', 'Parameters Challenge completed', 75),

('STU2024001', 'ACT_W3_004', '2024-08-15 11:15:00', 'Parameters Quiz completed', 85),
('STU2024002', 'ACT_W3_004', '2024-08-15 11:20:00', 'Parameters Quiz completed', 90),
('STU2024004', 'ACT_W3_004', '2024-08-15 11:25:00', 'Parameters Quiz completed', 80),
('STU2024005', 'ACT_W3_004', '2024-08-15 11:30:00', 'Parameters Quiz completed', 75),
('STU2024006', 'ACT_W3_004', '2024-08-15 11:35:00', 'Parameters Quiz completed', 100);
