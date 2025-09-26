# Course Engagement System - Main Server File
# This file creates the web server that handles all requests

# Import the tools we need
from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import os
import bcrypt
from functools import wraps
import random
import json
import time
from urllib.parse import unquote
from datetime import datetime, timedelta

# Create the Flask application
app = Flask(__name__)

# Enable CORS so React can talk to this server
CORS(app)

# Basic configuration
app.config['SECRET_KEY'] = 'your-secret-key-change-this-later'

# This function will run when someone visits the main page
@app.route('/')
def home():
    return "Course Engagement System Backend is Running!"

# Database connection functions
def get_db_connection():
    """
    This function creates a connection to your database
    Think of it as opening the door to your filing cabinet
    """
    # Path to your database file
    db_path = os.path.join(os.path.dirname(__file__), '..', 'database', 'ces.db')
    
    try:
        conn = sqlite3.connect(db_path)
        # This makes query results easier to work with (like dictionaries)
        conn.row_factory = sqlite3.Row
        return conn
    except sqlite3.Error as e:
        print(f"Database connection error: {e}")
        return None

def init_database():
    """
    This function sets up the database tables if they don't exist
    Think of it as setting up your filing cabinet drawers
    """
    schema_path = os.path.join(os.path.dirname(__file__), '..', 'database', 'ces.sql')
    sample_data_path = os.path.join(os.path.dirname(__file__), '..', 'database', 'sample_data.sql')
    
    conn = get_db_connection()
    if conn is None:
        print("Could not connect to database")
        return False
    
    try:
        # Read and execute schema
        if os.path.exists(schema_path):
            with open(schema_path, 'r', encoding='utf-8') as f:
                conn.executescript(f.read())
            print("Database schema loaded")
        
        # Read and execute sample data (only if tables are empty)
        cursor = conn.cursor()
        cursor.execute("SELECT COUNT(*) FROM users")
        user_count = cursor.fetchone()[0]
        
        if user_count == 0 and os.path.exists(sample_data_path):
            with open(sample_data_path, 'r', encoding='utf-8') as f:
                conn.executescript(f.read())
            print("Sample data loaded")
        
        # Always upsert the new students and supporting data so they exist in any DB state
        _upsert_new_students_and_supporting_data(conn)
        
        # Ensure badge tables and data exist
        _ensure_badge_tables_and_data(conn)
        
        conn.commit()
        return True
        
    except sqlite3.Error as e:
        print(f"Database initialization error: {e}")
        return False
    finally:
        conn.close()
# Internal helper: idempotently insert new students and supporting quiz/attendance
def _upsert_new_students_and_supporting_data(conn):
    try:
        cursor = conn.cursor()

        # Upsert students (INSERT OR IGNORE to avoid duplicates)
        students_to_add = [
            ('user_006','alice_ng','alice.ng@student.edu','hashed_password_6','STU2024004'),
            ('user_007','carlos_fern','carlos.fernandez@student.edu','hashed_password_7','STU2024005'),
            ('user_008','dina_khan','dina.khan@student.edu','hashed_password_8','STU2024006'),
            ('user_009','ethan_lee','ethan.lee@student.edu','hashed_password_9','STU2024007'),
            ('user_010','fatima_ali','fatima.ali@student.edu','hashed_password_10','STU2024008'),
            ('user_011','george_ivy','george.ivy@student.edu','hashed_password_11','STU2024009'),
            ('user_012','hana_park','hana.park@student.edu','hashed_password_12','STU2024010'),
            ('user_013','ivan_mora','ivan.morales@student.edu','hashed_password_13','STU2024011'),
            ('user_014','julia_ross','julia.ross@student.edu','hashed_password_14','STU2024012'),
            ('user_015','kevin_bao','kevin.bao@student.edu','hashed_password_15','STU2024013'),
            ('user_016','linda_chen','linda.chen@student.edu','hashed_password_16','STU2024014'),
            ('user_017','mario_rui','mario.ruiz@student.edu','hashed_password_17','STU2024015'),
            ('user_018','nora_said','nora.said@student.edu','hashed_password_18','STU2024016'),
            ('user_019','oliver_kim','oliver.kim@student.edu','hashed_password_19','STU2024017'),
            ('user_020','priya_das','priya.das@student.edu','hashed_password_20','STU2024018'),
            ('user_021','ravi_patel','ravi.patel@student.edu','hashed_password_21','STU2024019'),
            ('user_022','sara_cole','sara.cole@student.edu','hashed_password_22','STU2024020'),
            ('user_023','tina_grey','tina.grey@student.edu','hashed_password_23','STU2024021'),
            ('user_024','umair_ali','umair.ali@student.edu','hashed_password_24','STU2024022'),
            ('user_025','victor_ng','victor.ng@student.edu','hashed_password_25','STU2024023'),
            ('user_026','winnie_au','winnie.au@student.edu','hashed_password_26','STU2024024'),
            ('user_027','xia_liu','xia.liu@student.edu','hashed_password_27','STU2024025'),
            ('user_028','yara_said','yara.said@student.edu','hashed_password_28','STU2024026'),
            ('user_029','zane_kim','zane.kim@student.edu','hashed_password_29','STU2024027'),
            ('user_030','bongani_m','bongani.maseko@student.edu','hashed_password_30','STU2024028'),
            ('user_031','candice_v','candice.viljoen@student.edu','hashed_password_31','STU2024029'),
            ('user_032','dumi_n','dumisani.ndlovu@student.edu','hashed_password_32','STU2024030'),
            ('user_033','eshe_a','eshe.amedu@student.edu','hashed_password_33','STU2024031'),
            ('user_034','farai_m','farai.moyo@student.edu','hashed_password_34','STU2024032'),
            ('user_035','gugu_d','gugulethu.dube@student.edu','hashed_password_35','STU2024033'),
            ('user_036','hlengiwe_n','hlengiwe.ndaba@student.edu','hashed_password_36','STU2024034'),
            ('user_037','itumeleng_k','itumeleng.khoza@student.edu','hashed_password_37','STU2024035'),
            ('user_038','jabu_s','jabulani.sithole@student.edu','hashed_password_38','STU2024036'),
            ('user_039','khanyi_m','khanyisile.mthembu@student.edu','hashed_password_39','STU2024037'),
            ('user_040','lesedi_p','lesedi.pule@student.edu','hashed_password_40','STU2024038')
        ]
        cursor.executemany(
            """
            INSERT OR IGNORE INTO users (user_id, user_name, user_email, user_password, user_type, student_number)
            VALUES (?, ?, ?, ?, 'student', ?)
            """,
            students_to_add
        )

        # Ensure course exists (used by quiz below)
        cursor.execute("SELECT course_code FROM courses WHERE course_code = 'CS101'")
        if cursor.fetchone() is None:
            cursor.execute(
                "INSERT OR IGNORE INTO courses (course_code, course_name, lecturer_id) VALUES ('CS101','Introduction to Python Programming','LEC001')"
            )

        # Ensure enrollments into CS101 for all added students
        for _, _, _, _, student_number in students_to_add:
            cursor.execute(
                """
                INSERT OR IGNORE INTO enrollments (enrollment_id, student_number, course_code, year_of_degree)
                VALUES (?, ?, 'CS101', 2)
                """,
                (f'ENR_{student_number}', student_number)
            )

        # Upsert quiz and questions to enable badge testing
        cursor.execute(
            """
            INSERT OR IGNORE INTO activities (
                activity_id, course_code, activity_type, quiz_number, quiz_name, number_of_questions, quiz_random_password, date_of_activity, activity_completed
            ) VALUES ('ACT005','CS101','quiz','QUIZ003','Control Flow Basics',4,112233,'2024-01-25 10:00:00',1)
            """
        )
        cursor.execute(
            "INSERT OR IGNORE INTO questions (quest_id, activity_id, quest_text, quest_type, correct_answer) VALUES ('Q005','ACT005','Which keyword starts a conditional?','multiple_choice','if')"
        )
        cursor.execute(
            "INSERT OR IGNORE INTO questions (quest_id, activity_id, quest_text, quest_type, correct_answer) VALUES ('Q006','ACT005','How do you write a loop over range(3)?','text','for i in range(3):')"
        )

        # Provide attendance records for at least one new student to immediately earn badges
        cursor.execute(
            "INSERT OR IGNORE INTO attendance (student_number, activity_id, completed_at, student_response, score) VALUES ('STU2024010','ACT003','2024-01-17 09:30:00','Quiz completed',100)"
        )
        cursor.execute(
            "INSERT OR IGNORE INTO attendance (student_number, activity_id, completed_at, student_response, score) VALUES ('STU2024010','ACT005',datetime('now'),'Quiz completed',85)"
        )

        conn.commit()
        print("Upserted new students and supporting data")
    except sqlite3.Error as e:
        print(f"Upsert students/supporting data error: {e}")

# Internal helper: ensure badge tables and data exist
def _ensure_badge_tables_and_data(conn):
    try:
        cursor = conn.cursor()
        
        # Create badge tables if they don't exist
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS weekly_badges (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                badge_id TEXT NOT NULL,
                badge_name TEXT NOT NULL,
                badge_description TEXT NOT NULL,
                badge_criteria TEXT NOT NULL,
                badge_icon TEXT,
                badge_category TEXT DEFAULT 'weekly',
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        cursor.execute("""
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
            )
        """)
        
        cursor.execute("""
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
            )
        """)
        
        # Insert badge data if table is empty
        cursor.execute("SELECT COUNT(*) FROM weekly_badges")
        badge_count = cursor.fetchone()[0]
        
        if badge_count == 0:
            badges_to_insert = [
                ('weekly_attendance', 'Weekly Attendance Star', 'Complete all activities this week', 'Complete 3 or more activities this week', '⭐', 'weekly'),
                ('weekly_quiz_master', 'Weekly Quiz Master', 'Score 80% or higher on quizzes this week', 'Score 80% or higher on at least 2 quizzes this week', '🧠', 'weekly'),
                ('weekly_perfect_score', 'Perfect Score', 'Get 100% on any quiz this week', 'Score 100% on at least one quiz this week', '💯', 'weekly'),
                ('weekly_consistency', 'Consistency Champion', 'Complete activities on consecutive days', 'Complete activities on at least 3 different days this week', '📅', 'weekly'),
                ('weekly_explorer', 'Activity Explorer', 'Try both quizzes and games this week', 'Complete at least one quiz AND one game this week', '🔍', 'weekly'),
                ('weekly_improver', 'Improvement Star', 'Show improvement from last week', 'Complete more activities this week than last week', '📈', 'weekly'),
                ('we_missed_you', 'We Missed You', 'Come back this week and get a warm welcome badge', 'Return to class at least once this week after being absent', '💗', 'motivational'),
                ('comeback_camper', 'Comeback Camper', 'Two activities in a row starts your new streak!', 'Complete 2 activities back-to-back this week', '🔥', 'motivational'),
                ('fresh_start', 'Fresh Start', 'Join the next activity and claim your comeback! We got you.', 'Complete your first activity after a break', '🌱', 'motivational'),
                ('no_falling_behind', 'No Falling Behind', 'Hop back in—one session is all it takes to catch up!', 'Complete an activity to stay on track this week', '🛟', 'motivational')
            ]
            
            cursor.executemany(
                "INSERT INTO weekly_badges (badge_id, badge_name, badge_description, badge_criteria, badge_icon, badge_category) VALUES (?, ?, ?, ?, ?, ?)",
                badges_to_insert
            )
            print("✅ Inserted badge definitions")
        
        print("✅ Badge tables and data ensured")
    except sqlite3.Error as e:
        print(f"Error ensuring badge tables: {e}")

# Authentication helper functions
def verify_password(stored_password, provided_password):
    """
    Check if the password the user typed matches the stored password
    For now, we'll do simple comparison (we'll add hashing later)
    """
    # Handle different password formats
    if stored_password == provided_password:
        return True
    
    # Check if it's one of the sample passwords
    sample_passwords = ['password123', 'admin123', 'student123', 'lecturer123']
    if provided_password in sample_passwords and stored_password in sample_passwords:
        return True
    
    # For hashed passwords, do simple comparison for now
    return stored_password == provided_password

def get_user_by_username(username):
    """
    Find a user in the database by their username
    Returns the user info or None if not found
    """
    conn = get_db_connection()
    if conn is None:
        return None
    
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE user_name = ?", (username,))
        user = cursor.fetchone()
        
        if user:
            # Convert sqlite3.Row to dictionary for easier use
            return {
                'user_id': user['user_id'],
                'username': user['user_name'],
                'email': user['user_email'],
                'password': user['user_password'],
                'user_type': user['user_type'],
                'lecturer_id': user['lecturer_id'],
                'student_number': user['student_number']
            }
        return None
        
    except sqlite3.Error as e:
        print(f"Database error in get_user_by_username: {e}")
        return None
    finally:
        conn.close()

# Authentication endpoints
@app.route('/api/auth/login', methods=['POST'])
def login():
    """
    This endpoint handles user login
    Students and staff use the same login endpoint
    """
    try:
        # Get the data sent from the frontend
        data = request.get_json()
        
        # Check if required fields are provided
        if not data or 'username' not in data or 'password' not in data:
            return jsonify({'error': 'Username and password are required'}), 400
        
        username = data['username']
        password = data['password']
        
        print(f"Login attempt for username: {username}")
        
        # Find the user in database
        user = get_user_by_username(username)
        
        if user is None:
            print(f"User not found: {username}")
            # Let's check what users exist
            conn = get_db_connection()
            if conn:
                cursor = conn.cursor()
                cursor.execute("SELECT user_name, user_type FROM users LIMIT 5")
                users = cursor.fetchall()
                print(f"Available users: {[u['user_name'] for u in users]}")
                conn.close()
            return jsonify({'error': 'Invalid username or password'}), 401
        
        print(f"Found user: {user['username']}, stored password: {user['password']}, provided: {password}")
        
        # Check password
        if not verify_password(user['password'], password):
            print(f"Wrong password for user: {username}")
            return jsonify({'error': 'Invalid username or password'}), 401
        
        # Login successful!
        print(f"Successful login for: {username}, type: {user['user_type']}")
        
        # Return user info (without password)
        return jsonify({
            'message': 'Login successful',
            'user': {
                'user_id': user['user_id'],
                'username': user['username'],
                'email': user['email'],
                'user_type': user['user_type'],
                'lecturer_id': user['lecturer_id'],
                'student_number': user['student_number']
            }
        }), 200
        
    except Exception as e:
        print(f"Login error: {e}")
        return jsonify({'error': 'Login failed'}), 500

@app.route('/api/auth/logout', methods=['POST'])
def logout():
    """
    Handle user logout
    For now, this is simple since we're not using sessions yet
    """
    return jsonify({'message': 'Logout successful'}), 200

# Admin endpoint to add new students into existing database
@app.route('/api/admin/add-students', methods=['POST'])
def admin_add_students():
    """
    Insert a predefined set of new students into the existing database.
    Safe to run multiple times: uses INSERT OR IGNORE to avoid duplicates.
    """
    students_to_add = [
        {'user_id': 'user_006', 'user_name': 'alice_ng', 'user_email': 'alice.ng@student.edu', 'user_password': 'hashed_password_6', 'student_number': 'STU2024004'},
        {'user_id': 'user_007', 'user_name': 'carlos_fern', 'user_email': 'carlos.fernandez@student.edu', 'user_password': 'hashed_password_7', 'student_number': 'STU2024005'},
        {'user_id': 'user_008', 'user_name': 'dina_khan', 'user_email': 'dina.khan@student.edu', 'user_password': 'hashed_password_8', 'student_number': 'STU2024006'},
        {'user_id': 'user_009', 'user_name': 'ethan_lee', 'user_email': 'ethan.lee@student.edu', 'user_password': 'hashed_password_9', 'student_number': 'STU2024007'},
        {'user_id': 'user_010', 'user_name': 'fatima_ali', 'user_email': 'fatima.ali@student.edu', 'user_password': 'hashed_password_10', 'student_number': 'STU2024008'},
        {'user_id': 'user_011', 'user_name': 'george_ivy', 'user_email': 'george.ivy@student.edu', 'user_password': 'hashed_password_11', 'student_number': 'STU2024009'},
        {'user_id': 'user_012', 'user_name': 'hana_park', 'user_email': 'hana.park@student.edu', 'user_password': 'hashed_password_12', 'student_number': 'STU2024010'},
        {'user_id': 'user_013', 'user_name': 'ivan_mora', 'user_email': 'ivan.morales@student.edu', 'user_password': 'hashed_password_13', 'student_number': 'STU2024011'},
        {'user_id': 'user_014', 'user_name': 'julia_ross', 'user_email': 'julia.ross@student.edu', 'user_password': 'hashed_password_14', 'student_number': 'STU2024012'},
        {'user_id': 'user_015', 'user_name': 'kevin_bao', 'user_email': 'kevin.bao@student.edu', 'user_password': 'hashed_password_15', 'student_number': 'STU2024013'},
        {'user_id': 'user_016', 'user_name': 'linda_chen', 'user_email': 'linda.chen@student.edu', 'user_password': 'hashed_password_16', 'student_number': 'STU2024014'},
        {'user_id': 'user_017', 'user_name': 'mario_rui', 'user_email': 'mario.ruiz@student.edu', 'user_password': 'hashed_password_17', 'student_number': 'STU2024015'},
        {'user_id': 'user_018', 'user_name': 'nora_said', 'user_email': 'nora.said@student.edu', 'user_password': 'hashed_password_18', 'student_number': 'STU2024016'},
        {'user_id': 'user_019', 'user_name': 'oliver_kim', 'user_email': 'oliver.kim@student.edu', 'user_password': 'hashed_password_19', 'student_number': 'STU2024017'},
        {'user_id': 'user_020', 'user_name': 'priya_das', 'user_email': 'priya.das@student.edu', 'user_password': 'hashed_password_20', 'student_number': 'STU2024018'}
    ]

    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500

    inserted = 0
    skipped = 0
    conflicts = []
    try:
        cursor = conn.cursor()
        for s in students_to_add:
            try:
                cursor.execute(
                    """
                    INSERT OR IGNORE INTO users
                    (user_id, user_name, user_email, user_password, user_type, student_number)
                    VALUES (?, ?, ?, ?, 'student', ?)
                    """,
                    (s['user_id'], s['user_name'], s['user_email'], s['user_password'], s['student_number'])
                )
                if cursor.rowcount == 0:
                    skipped += 1
                    conflicts.append({'user_name': s['user_name'], 'student_number': s['student_number']})
                else:
                    inserted += 1
            except sqlite3.Error as e:
                skipped += 1
                conflicts.append({'user_name': s['user_name'], 'error': str(e)})
        conn.commit()
        return jsonify({'message': 'Add students completed', 'inserted': inserted, 'skipped': skipped, 'conflicts': conflicts}), 200
    except sqlite3.Error as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500
    finally:
        conn.close()

# Course management endpoints
@app.route('/api/courses', methods=['GET'])
def get_courses():
    """
    Get list of courses
    Staff see all courses they teach
    Students see courses they're enrolled in
    """
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        
        # For now, return all courses since we don't have session management yet
        # In a real system, you'd filter based on the logged-in user
        cursor.execute("""
            SELECT c.course_code, c.course_name, c.lecturer_id,
                   u.user_name as lecturer_name
            FROM courses c
            JOIN users u ON c.lecturer_id = u.lecturer_id
            ORDER BY c.course_code
        """)
        
        courses = cursor.fetchall()
        
        # Convert to list of dictionaries
        course_list = []
        for course in courses:
            course_list.append({
                'course_code': course['course_code'],
                'course_name': course['course_name'],
                'lecturer_id': course['lecturer_id'],
                'lecturer_name': course['lecturer_name']
            })
        
        return jsonify({
            'courses': course_list,
            'total': len(course_list)
        }), 200
        
    except sqlite3.Error as e:
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500
    finally:
        conn.close()

@app.route('/api/courses/<course_code>', methods=['GET'])
def get_course_details(course_code):
    """
    Get detailed information about a specific course
    Includes enrolled students and recent activities
    """
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        
        # Get course information
        cursor.execute("""
            SELECT c.course_code, c.course_name, c.lecturer_id,
                   u.user_name as lecturer_name, u.user_email as lecturer_email
            FROM courses c
            JOIN users u ON c.lecturer_id = u.lecturer_id
            WHERE c.course_code = ?
        """, (course_code,))
        
        course = cursor.fetchone()
        
        if not course:
            return jsonify({'error': 'Course not found'}), 404
        
        # Get enrolled students
        cursor.execute("""
            SELECT e.student_number, u.user_name as student_name, 
                   u.user_email as student_email, e.year_of_degree
            FROM enrollments e
            JOIN users u ON e.student_number = u.student_number
            WHERE e.course_code = ?
            ORDER BY u.user_name
        """, (course_code,))
        
        students = cursor.fetchall()
        
        # Get recent activities for this course
        cursor.execute("""
            SELECT activity_id, activity_type, date_of_activity, 
                   activity_completed,
                   COALESCE(game_name, quiz_name) as activity_name
            FROM activities
            WHERE course_code = ?
            ORDER BY date_of_activity DESC
            LIMIT 10
        """, (course_code,))
        
        activities = cursor.fetchall()
        
        # Convert to dictionaries
        course_details = {
            'course_code': course['course_code'],
            'course_name': course['course_name'],
            'lecturer_id': course['lecturer_id'],
            'lecturer_name': course['lecturer_name'],
            'lecturer_email': course['lecturer_email'],
            'students': [dict(student) for student in students],
            'recent_activities': [dict(activity) for activity in activities],
            'total_students': len(students)
        }
        
        return jsonify(course_details), 200
        
    except sqlite3.Error as e:
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500
    finally:
        conn.close()

"""
Badges endpoint (database-driven)
Rules:
- Attendance Star: completed >= 75% of activities in course
- Quiz Master: >= 3 quizzes with score >= 80
- Consistent Participant: submitted any activity in last 14 days
- Getting Started: completed >= 1 activity
"""
# Weekly Badges endpoint - Comprehensive weekly badge system
@app.route('/api/badges/<course_code>/<student_number>', methods=['GET'])
def get_weekly_badges(course_code, student_number):
    """
    Get weekly badges for a specific student in a course
    Badges refresh every week and are based on weekly activity completion
    """
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        import datetime
        
        # Get current week start (Monday) and end (Sunday)
        today = datetime.date.today()
        days_since_monday = today.weekday()
        current_week_start = today - datetime.timedelta(days=days_since_monday)
        current_week_end = current_week_start + datetime.timedelta(days=6)
        
        # Convert to strings for SQL queries
        current_week_start_str = current_week_start.strftime('%Y-%m-%d')
        current_week_end_str = current_week_end.strftime('%Y-%m-%d')
        
        # Get all available weekly badges
        cursor.execute("""
            SELECT badge_id, badge_name, badge_description, badge_criteria, badge_icon
            FROM weekly_badges 
            WHERE is_active = TRUE
            ORDER BY badge_id
        """)
        available_badges = cursor.fetchall()
        
        # Get student's activities completed this week
        cursor.execute("""
            SELECT a.activity_id, a.activity_type, atd.score, atd.completed_at
            FROM activities a
            JOIN attendance atd ON atd.activity_id = a.activity_id
            WHERE a.course_code = ? 
            AND atd.student_number = ?
            AND DATE(atd.completed_at) >= ?
            AND DATE(atd.completed_at) <= ?
            ORDER BY atd.completed_at
        """, (course_code, student_number, current_week_start_str, current_week_end_str))
        
        weekly_activities = cursor.fetchall()
        
        # Get student's activities from last week for comparison
        last_week_start = current_week_start - datetime.timedelta(days=7)
        last_week_end = last_week_start + datetime.timedelta(days=6)
        last_week_start_str = last_week_start.strftime('%Y-%m-%d')
        last_week_end_str = last_week_end.strftime('%Y-%m-%d')
        
        cursor.execute("""
            SELECT COUNT(*) as last_week_count
            FROM activities a
            JOIN attendance atd ON atd.activity_id = a.activity_id
            WHERE a.course_code = ? 
            AND atd.student_number = ?
            AND DATE(atd.completed_at) >= ?
            AND DATE(atd.completed_at) <= ?
        """, (course_code, student_number, last_week_start_str, last_week_end_str))
        
        last_week_activities_count = cursor.fetchone()['last_week_count'] or 0
        
        # Calculate badge progress and status
        badges = []
        weekly_stats = {
            'total_activities': len(weekly_activities),
            'quiz_count': len([a for a in weekly_activities if a['activity_type'] == 'quiz']),
            'game_count': len([a for a in weekly_activities if a['activity_type'] == 'game']),
            'high_scores': len([a for a in weekly_activities if a['score'] and a['score'] >= 80]),
            'perfect_scores': len([a for a in weekly_activities if a['score'] and a['score'] == 100]),
            'completion_days': len(set([a['completed_at'][:10] for a in weekly_activities if a['completed_at']])),
            'early_completions': len([a for a in weekly_activities if a['completed_at'] and datetime.datetime.strptime(a['completed_at'][:10], '%Y-%m-%d').weekday() <= 2]),
            'last_week_count': last_week_activities_count
        }
        
        for badge in available_badges:
            badge_id = badge['badge_id']
            badge_name = badge['badge_name']
            badge_description = badge['badge_description']
            badge_criteria = badge['badge_criteria']
            badge_icon = badge['badge_icon']
            
            # Calculate progress for each badge type
            progress = 0
            target = 1
            earned = False
            progress_text = ""
            
            if badge_id == 'weekly_attendance':
                target = 3
                progress = weekly_stats['total_activities']
                earned = progress >= target
                progress_text = f"{progress}/{target} activities completed"
                
            elif badge_id == 'weekly_quiz_master':
                target = 2
                progress = weekly_stats['high_scores']
                earned = progress >= target
                progress_text = f"{progress}/{target} quizzes with 80%+ score"
                
            elif badge_id == 'weekly_perfect_score':
                target = 1
                progress = weekly_stats['perfect_scores']
                earned = progress >= target
                progress_text = f"{progress}/{target} perfect scores (100%)"
                
            elif badge_id == 'weekly_consistency':
                target = 3
                progress = weekly_stats['completion_days']
                earned = progress >= target
                progress_text = f"{progress}/{target} different days active"
                
            elif badge_id == 'weekly_explorer':
                target = 2
                progress = 1 if (weekly_stats['quiz_count'] > 0 and weekly_stats['game_count'] > 0) else 0
                earned = progress >= 1
                progress_text = "Complete both quiz and game" if not earned else "Both activity types completed"
                
            elif badge_id == 'weekly_improver':
                target = 1
                progress = 1 if weekly_stats['total_activities'] > last_week_activities_count else 0
                earned = progress >= target
                progress_text = f"Last week: {last_week_activities_count}, This week: {weekly_stats['total_activities']}"
                
            # Motivational comeback badges
            elif badge_id == 'we_missed_you':
                # Check if student was absent last week but active this week
                target = 1
                progress = 1 if (last_week_activities_count == 0 and weekly_stats['total_activities'] > 0) else 0
                earned = progress >= target
                progress_text = "Return after a break" if not earned else "Welcome back!"
                
            elif badge_id == 'comeback_camper':
                # Check for consecutive activities (within 2 hours)
                target = 1
                progress = 0
                if len(weekly_activities) >= 2:
                    for i in range(len(weekly_activities) - 1):
                        time1 = datetime.datetime.strptime(weekly_activities[i]['completed_at'], '%Y-%m-%d %H:%M:%S')
                        time2 = datetime.datetime.strptime(weekly_activities[i+1]['completed_at'], '%Y-%m-%d %H:%M:%S')
                        if (time2 - time1).total_seconds() <= 7200:  # 2 hours
                            progress = 1
                            break
                earned = progress >= target
                progress_text = "Complete 2 activities in a row" if not earned else "Streak started!"
                
            elif badge_id == 'fresh_start':
                # First activity of the week after being inactive
                target = 1
                progress = 1 if (weekly_stats['total_activities'] == 1 and last_week_activities_count == 0) else 0
                earned = progress >= target
                progress_text = "Complete your first activity" if not earned else "Great start!"
                
            elif badge_id == 'no_falling_behind':
                # Any activity completion to stay on track
                target = 1
                progress = 1 if weekly_stats['total_activities'] > 0 else 0
                earned = progress >= target
                progress_text = "Complete any activity this week" if not earned else "Staying on track!"
            
            # Check if student has any activities completed (for new students)
            has_any_activities = weekly_stats['total_activities'] > 0
            
            badges.append({
                'id': badge_id,
                'name': badge_name,
                'description': badge_description,
                'criteria': badge_criteria,
                'icon': badge_icon,
                'earned': earned and has_any_activities,
                'progress': progress,
                'target': target,
                'progress_text': progress_text,
                'disabled': not has_any_activities,
                'week_start': current_week_start_str,
                'week_end': current_week_end_str
            })
        
        # Get historical badge achievements for this student
        cursor.execute("""
            SELECT wb.badge_name, wb.badge_icon, sba.week_start, sba.earned_at
            FROM student_badge_achievements sba
            JOIN weekly_badges wb ON sba.badge_id = wb.badge_id
            WHERE sba.student_number = ? AND sba.course_code = ?
            ORDER BY sba.earned_at DESC
            LIMIT 10
        """, (student_number, course_code))
        
        recent_achievements = cursor.fetchall()
        
        return jsonify({
            'badges': badges,
            'weekly_stats': weekly_stats,
            'current_week': {
                'start': current_week_start_str,
                'end': current_week_end_str
            },
            'recent_achievements': [dict(achievement) for achievement in recent_achievements],
            'is_new_student': not has_any_activities
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Failed to load weekly badges: {str(e)}'}), 500
    finally:
        conn.close()

# Internal function to update badge progress (called from activity submission)
def _update_badge_progress_internal(student_number, course_code):
    """
    Internal function to update badge progress when a student completes an activity
    """
    conn = get_db_connection()
    if conn is None:
        return False
    
    try:
        cursor = conn.cursor()
        
        # Get current week
        today = datetime.date.today()
        days_since_monday = today.weekday()
        current_week_start = today - datetime.timedelta(days=days_since_monday)
        current_week_end = current_week_start + datetime.timedelta(days=6)
        current_week_start_str = current_week_start.strftime('%Y-%m-%d')
        current_week_end_str = current_week_end.strftime('%Y-%m-%d')
        
        # Get student's weekly activities
        cursor.execute("""
            SELECT a.activity_id, a.activity_type, atd.score, atd.completed_at
            FROM activities a
            JOIN attendance atd ON atd.activity_id = a.activity_id
            WHERE a.course_code = ? 
            AND atd.student_number = ?
            AND DATE(atd.completed_at) >= ?
            AND DATE(atd.completed_at) <= ?
        """, (course_code, student_number, current_week_start_str, current_week_end_str))
        
        weekly_activities = cursor.fetchall()
        
        # Get last week's activity count for comparison
        last_week_start = current_week_start - datetime.timedelta(days=7)
        last_week_end = last_week_start + datetime.timedelta(days=6)
        last_week_start_str = last_week_start.strftime('%Y-%m-%d')
        last_week_end_str = last_week_end.strftime('%Y-%m-%d')
        
        cursor.execute("""
            SELECT COUNT(*) as last_week_count
            FROM activities a
            JOIN attendance atd ON atd.activity_id = a.activity_id
            WHERE a.course_code = ? 
            AND atd.student_number = ?
            AND DATE(atd.completed_at) >= ?
            AND DATE(atd.completed_at) <= ?
        """, (course_code, student_number, last_week_start_str, last_week_end_str))
        
        last_week_activities_count = cursor.fetchone()['last_week_count'] or 0
        
        # Calculate stats
        weekly_stats = {
            'total_activities': len(weekly_activities),
            'quiz_count': len([a for a in weekly_activities if a['activity_type'] == 'quiz']),
            'game_count': len([a for a in weekly_activities if a['activity_type'] == 'game']),
            'high_scores': len([a for a in weekly_activities if a['score'] and a['score'] >= 80]),
            'perfect_scores': len([a for a in weekly_activities if a['score'] and a['score'] == 100]),
            'completion_days': len(set([a['completed_at'][:10] for a in weekly_activities if a['completed_at']])),
            'early_completions': len([a for a in weekly_activities if a['completed_at'] and datetime.datetime.strptime(a['completed_at'][:10], '%Y-%m-%d').weekday() <= 2])
        }
        
        # Get all weekly badges
        cursor.execute("SELECT badge_id FROM weekly_badges WHERE is_active = TRUE")
        badge_ids = [row['badge_id'] for row in cursor.fetchall()]
        
        # Update progress for each badge
        for badge_id in badge_ids:
            progress = 0
            target = 1
            earned = False
            
            if badge_id == 'weekly_attendance':
                target = 3
                progress = weekly_stats['total_activities']
                earned = progress >= target
                
            elif badge_id == 'weekly_quiz_master':
                target = 2
                progress = weekly_stats['high_scores']
                earned = progress >= target
                
            elif badge_id == 'weekly_perfect_score':
                target = 1
                progress = weekly_stats['perfect_scores']
                earned = progress >= target
                
            elif badge_id == 'weekly_consistency':
                target = 3
                progress = weekly_stats['completion_days']
                earned = progress >= target
                
            elif badge_id == 'weekly_explorer':
                target = 1
                progress = 1 if (weekly_stats['quiz_count'] > 0 and weekly_stats['game_count'] > 0) else 0
                earned = progress >= target
                
            elif badge_id == 'weekly_improver':
                target = 1
                progress = 1 if weekly_stats['total_activities'] > last_week_activities_count else 0
                earned = progress >= target
                
            # Motivational comeback badges
            elif badge_id == 'we_missed_you':
                target = 1
                progress = 1 if (last_week_activities_count == 0 and weekly_stats['total_activities'] > 0) else 0
                earned = progress >= target
                
            elif badge_id == 'comeback_camper':
                target = 1
                progress = 0
                if len(weekly_activities) >= 2:
                    for i in range(len(weekly_activities) - 1):
                        time1 = datetime.datetime.strptime(weekly_activities[i]['completed_at'], '%Y-%m-%d %H:%M:%S')
                        time2 = datetime.datetime.strptime(weekly_activities[i+1]['completed_at'], '%Y-%m-%d %H:%M:%S')
                        if (time2 - time1).total_seconds() <= 7200:  # 2 hours
                            progress = 1
                            break
                earned = progress >= target
                
            elif badge_id == 'fresh_start':
                target = 1
                progress = 1 if (weekly_stats['total_activities'] == 1 and last_week_activities_count == 0) else 0
                earned = progress >= target
                
            elif badge_id == 'no_falling_behind':
                target = 1
                progress = 1 if weekly_stats['total_activities'] > 0 else 0
                earned = progress >= target
            
            # Update or insert progress
            cursor.execute("""
                INSERT OR REPLACE INTO weekly_badge_progress 
                (student_number, course_code, badge_id, week_start, week_end, 
                 progress_value, target_value, is_earned, earned_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (student_number, course_code, badge_id, current_week_start_str, 
                  current_week_end_str, progress, target, earned, 
                  datetime.datetime.now().isoformat() if earned else None))
            
            # If badge was just earned, add to achievements
            if earned:
                cursor.execute("""
                    INSERT OR IGNORE INTO student_badge_achievements 
                    (student_number, course_code, badge_id, week_start, week_end)
                    VALUES (?, ?, ?, ?, ?)
                """, (student_number, course_code, badge_id, current_week_start_str, current_week_end_str))
        
        conn.commit()
        return True
        
    except Exception as e:
        print(f"Error updating badge progress: {e}")
        return False
    finally:
        conn.close()

# Debug endpoint to check badge system
@app.route('/api/debug/badges', methods=['GET'])
def debug_badges():
    """Debug endpoint to check badge system status"""
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        
        # Check if badge tables exist
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE '%badge%'")
        badge_tables = [row['name'] for row in cursor.fetchall()]
        
        # Check badge count
        cursor.execute("SELECT COUNT(*) as count FROM weekly_badges")
        badge_count = cursor.fetchone()['count']
        
        # Get sample badges
        cursor.execute("SELECT badge_id, badge_name, badge_category FROM weekly_badges LIMIT 5")
        sample_badges = cursor.fetchall()
        
        return jsonify({
            'badge_tables': badge_tables,
            'badge_count': badge_count,
            'sample_badges': [dict(badge) for badge in sample_badges],
            'status': 'Badge system is working' if badge_count > 0 else 'No badges found'
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Badge debug failed: {str(e)}'}), 500
    finally:
        conn.close()

# Update badge progress when student completes an activity
@app.route('/api/badges/update-progress', methods=['POST'])
def update_badge_progress():
    """
    Update badge progress when a student completes an activity
    This should be called after activity submission
    """
    try:
        data = request.get_json()
        if not data or 'student_number' not in data or 'course_code' not in data:
            return jsonify({'error': 'Student number and course code are required'}), 400
        
        student_number = data['student_number']
        course_code = data['course_code']
        
        conn = get_db_connection()
        if conn is None:
            return jsonify({'error': 'Database connection failed'}), 500
        
        try:
            cursor = conn.cursor()
            
            # Get current week
            today = datetime.date.today()
            days_since_monday = today.weekday()
            current_week_start = today - datetime.timedelta(days=days_since_monday)
            current_week_end = current_week_start + datetime.timedelta(days=6)
            current_week_start_str = current_week_start.strftime('%Y-%m-%d')
            current_week_end_str = current_week_end.strftime('%Y-%m-%d')
            
            # Get student's weekly activities
            cursor.execute("""
                SELECT a.activity_id, a.activity_type, atd.score, atd.completed_at
                FROM activities a
                JOIN attendance atd ON atd.activity_id = a.activity_id
                WHERE a.course_code = ? 
                AND atd.student_number = ?
                AND DATE(atd.completed_at) >= ?
                AND DATE(atd.completed_at) <= ?
            """, (course_code, student_number, current_week_start_str, current_week_end_str))
            
            weekly_activities = cursor.fetchall()
            
            # Calculate stats
            weekly_stats = {
                'total_activities': len(weekly_activities),
                'quiz_count': len([a for a in weekly_activities if a['activity_type'] == 'quiz']),
                'game_count': len([a for a in weekly_activities if a['activity_type'] == 'game']),
                'high_scores': len([a for a in weekly_activities if a['score'] and a['score'] >= 80]),
                'perfect_scores': len([a for a in weekly_activities if a['score'] and a['score'] == 100]),
                'completion_days': len(set([a['completed_at'][:10] for a in weekly_activities if a['completed_at']])),
                'early_completions': len([a for a in weekly_activities if a['completed_at'] and datetime.datetime.strptime(a['completed_at'][:10], '%Y-%m-%d').weekday() <= 2])
            }
            
            # Get all weekly badges
            cursor.execute("SELECT badge_id FROM weekly_badges WHERE is_active = TRUE")
            badge_ids = [row['badge_id'] for row in cursor.fetchall()]
            
            # Update progress for each badge
            for badge_id in badge_ids:
                progress = 0
                target = 1
                earned = False
                
                if badge_id == 'weekly_attendance':
                    target = 3
                    progress = weekly_stats['total_activities']
                    earned = progress >= target
                    
                elif badge_id == 'weekly_quiz_master':
                    target = 2
                    progress = weekly_stats['high_scores']
                    earned = progress >= target
                    
                elif badge_id == 'weekly_early_bird':
                    target = 2
                    progress = weekly_stats['early_completions']
                    earned = progress >= target
                    
                elif badge_id == 'weekly_perfect_score':
                    target = 1
                    progress = weekly_stats['perfect_scores']
                    earned = progress >= target
                    
                elif badge_id == 'weekly_consistency':
                    target = 3
                    progress = weekly_stats['completion_days']
                    earned = progress >= target
                    
                elif badge_id == 'weekly_explorer':
                    target = 1
                    progress = 1 if (weekly_stats['quiz_count'] > 0 and weekly_stats['game_count'] > 0) else 0
                    earned = progress >= target
                    
                elif badge_id == 'weekly_speedster':
                    target = 1
                    progress = 0
                    if len(weekly_activities) >= 2:
                        for i in range(len(weekly_activities) - 1):
                            time1 = datetime.datetime.strptime(weekly_activities[i]['completed_at'], '%Y-%m-%d %H:%M:%S')
                            time2 = datetime.datetime.strptime(weekly_activities[i+1]['completed_at'], '%Y-%m-%d %H:%M:%S')
                            if (time2 - time1).total_seconds() <= 1800:
                                progress = 1
                                break
                    earned = progress >= target
                
                # Update or insert progress
                cursor.execute("""
                    INSERT OR REPLACE INTO weekly_badge_progress 
                    (student_number, course_code, badge_id, week_start, week_end, 
                     progress_value, target_value, is_earned, earned_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (student_number, course_code, badge_id, current_week_start_str, 
                      current_week_end_str, progress, target, earned, 
                      datetime.datetime.now().isoformat() if earned else None))
                
                # If badge was just earned, add to achievements
                if earned:
                    cursor.execute("""
                        INSERT OR IGNORE INTO student_badge_achievements 
                        (student_number, course_code, badge_id, week_start, week_end)
                        VALUES (?, ?, ?, ?, ?)
                    """, (student_number, course_code, badge_id, current_week_start_str, current_week_end_str))
            
            conn.commit()
            return jsonify({'message': 'Badge progress updated successfully'}), 200
            
        except Exception as e:
            return jsonify({'error': f'Database error: {str(e)}'}), 500
        finally:
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

# Add these new endpoints to your existing app.py file

# Activity creation endpoint (UPDATED to support both quiz and jumble)
@app.route('/api/activities', methods=['POST'])
def create_activity():
    """
    Create a new activity (quiz or jumble)
    """
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data or 'course_code' not in data or 'activity_type' not in data:
            return jsonify({'error': 'Course code and activity type are required'}), 400
        
        conn = get_db_connection()
        if conn is None:
            return jsonify({'error': 'Database connection failed'}), 500
        
        try:
            cursor = conn.cursor()
            
            # Generate a unique activity ID
            activity_id = f"ACT{int(time.time())}{random.randint(100, 999)}"
            password = random.randint(100000, 999999)
            
            # Insert activity into database
            # Determine date_of_activity (default: today)
            try:
                provided_date = data.get('date_of_activity')
                if provided_date:
                    # Expecting 'YYYY-MM-DD'
                    date_obj = datetime.strptime(provided_date, '%Y-%m-%d')
                else:
                    date_obj = datetime.now()
                date_of_activity_str = date_obj.strftime('%Y-%m-%d 00:00:00')
            except Exception:
                date_of_activity_str = datetime.now().strftime('%Y-%m-%d 00:00:00')
            if data['activity_type'] == 'quiz':
                cursor.execute("""
                    INSERT INTO activities (activity_id, course_code, activity_type, 
                                           quiz_name, number_of_questions, quiz_random_password, date_of_activity)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                """, (activity_id, data['course_code'], 'quiz', 
                      data.get('name', 'Untitled Quiz'), 
                      data.get('number_of_questions', 0),
                      password,
                      date_of_activity_str))
                
                # Insert questions if provided
                if 'questions' in data and data['questions']:
                    for i, question in enumerate(data['questions']):
                        quest_id = f"Q{activity_id}{i}"
                        # Store options as JSON for multiple choice questions
                        if question.get('type') == 'multiple_choice' and 'options' in question and question.get('options'):
                            # Filter out empty options
                            valid_options = [opt for opt in question.get('options', []) if opt and opt.strip()]
                            if valid_options:
                                options_json = json.dumps(valid_options)
                                correct_answer = question.get('answer', '')
                                # Store as: "answer|options_json"
                                combined_answer = f"{correct_answer}|{options_json}"
                            else:
                                combined_answer = question.get('answer', '')
                        else:
                            combined_answer = question.get('answer', '')
                        
                        cursor.execute("""
                            INSERT INTO questions (quest_id, activity_id, quest_text, 
                                                  quest_type, correct_answer)
                            VALUES (?, ?, ?, ?, ?)
                        """, (quest_id, activity_id, question.get('text', ''),
                              question.get('type', 'multiple_choice'), combined_answer))
                
            elif data['activity_type'] == 'jumble':
                # Validate Jumble word
                word = data.get('word', '').strip().lower()
                if not word or len(word) < 3 or len(word) > 15:
                    return jsonify({'error': 'Jumble word must be 3-15 letters long'}), 400
                
                cursor.execute("""
                    INSERT INTO activities (activity_id, course_code, activity_type, 
                                           game_name, random_password, date_of_activity)
                    VALUES (?, ?, ?, ?, ?, ?)
                """, (activity_id, data['course_code'], 'game', 
                      data.get('name', f'Unscramble'),
                      password,
                      date_of_activity_str))
                
                # Store the word in quiz_name to avoid UNIQUE constraint on game_number
                cursor.execute("""
                    UPDATE activities SET quiz_name = ? 
                    WHERE activity_id = ?
                """, (word, activity_id))
            
            conn.commit()
            
            return jsonify({
                'message': 'Activity created successfully',
                'activity_id': activity_id,
                'random_password': password,
                'activity_type': data['activity_type']
            }), 201
            
        except sqlite3.Error as e:
            return jsonify({'error': f'Database error: {str(e)}'}), 500
        finally:
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

# Get activities for a specific course
@app.route('/api/activities/course/<course_code>', methods=['GET'])
def get_course_activities(course_code):
    """
    Get all activities for a specific course
    """
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        
        # Get activities with questions for quizzes
        cursor.execute("""
            SELECT a.activity_id, a.course_code, a.activity_type, a.date_of_activity,
                   a.activity_completed, a.game_name, a.quiz_name, a.number_of_questions,
                   a.random_password, a.quiz_random_password
            FROM activities a
            WHERE a.course_code = ?
            ORDER BY a.created_at DESC
        """, (course_code,))
        
        activities = cursor.fetchall()
        
        # Convert to list of dictionaries and get questions for quizzes
        activity_list = []
        for activity in activities:
            activity_dict = dict(activity)
            
            # Get questions for quiz activities
            if activity['activity_type'] == 'quiz':
                cursor.execute("""
                    SELECT quest_text, quest_type, correct_answer
                    FROM questions
                    WHERE activity_id = ?
                    ORDER BY quest_id
                """, (activity['activity_id'],))
                
                questions = cursor.fetchall()
                activity_dict['questions'] = [dict(q) for q in questions]
            
            # For Jumble games, get the word from quiz_name field (our storage hack)
            elif activity['activity_type'] == 'game':
                cursor.execute("""
                    SELECT quiz_name as word FROM activities WHERE activity_id = ?
                """, (activity['activity_id'],))
                word_result = cursor.fetchone()
                if word_result:
                    activity_dict['word'] = word_result['word']
            
            activity_list.append(activity_dict)
        
        return jsonify({
            'activities': activity_list,
            'total': len(activity_list)
        }), 200
        
    except sqlite3.Error as e:
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500
    finally:
        conn.close()

# Activity submission endpoint
@app.route('/api/activities/<activity_id>/submit', methods=['POST'])
def submit_activity(activity_id):
    """
    Submit completed activity (quiz or jumble)
    """
    try:
        data = request.get_json()
        
        if not data or 'student_number' not in data:
            return jsonify({'error': 'Student number is required'}), 400
        
        conn = get_db_connection()
        if conn is None:
            return jsonify({'error': 'Database connection failed'}), 500
        
        try:
            cursor = conn.cursor()
            
            # Get activity details
            cursor.execute("""
                SELECT * FROM activities WHERE activity_id = ?
            """, (activity_id,))
            
            activity = cursor.fetchone()
            if not activity:
                return jsonify({'error': 'Activity not found'}), 404
            
            # Enforce activity closing at midnight of its scheduled date
            try:
                date_str = activity['date_of_activity']
                if date_str:
                    # date_of_activity stored as 'YYYY-MM-DD HH:MM:SS' at 00:00:00
                    activity_day = datetime.strptime(str(date_str).split('.')[0], '%Y-%m-%d %H:%M:%S')
                    cutoff = activity_day + timedelta(days=1)  # midnight next day
                    if datetime.now() > cutoff:
                        return jsonify({'error': 'Activity is closed'}), 400
            except Exception:
                pass

            # Check if already submitted
            cursor.execute("""
                SELECT id FROM attendance WHERE student_number = ? AND activity_id = ?
            """, (data['student_number'], activity_id))
            
            if cursor.fetchone():
                return jsonify({'error': 'Activity already submitted'}), 400
            
            score = 0
            response_data = {}
            
            if activity['activity_type'] == 'quiz':
                # Handle quiz submission
                answers = data.get('answers', [])
                
                # Get correct answers
                cursor.execute("""
                    SELECT quest_text, correct_answer FROM questions 
                    WHERE activity_id = ? ORDER BY quest_id
                """, (activity_id,))
                
                questions = cursor.fetchall()
                
                # Calculate score
                if questions:
                    correct_count = 0
                    for i, question in enumerate(questions):
                        # Parse correct answer to get just the answer part (not the options)
                        correct_answer = question['correct_answer']
                        if '|' in correct_answer:
                            # New format: "answer|options_json" - extract just the answer
                            correct_answer = correct_answer.split('|')[0]
                        
                        if i < len(answers) and answers[i] == correct_answer:
                            correct_count += 1
                    
                    score = (correct_count / len(questions)) * 100
                
                response_data = {
                    'score': score,
                    'correct_answers': len(questions) if questions else 0,
                    'total_questions': len(questions) if questions else 0
                }
                
                # Store quiz responses as JSON
                student_response = json.dumps(answers)
            
            elif activity['activity_type'] == 'game':  # Unscramble
                # Handle unscramble submission
                attempts = data.get('jumble_attempts', [])
                
                # Get the target word (prefer quiz_name, fallback to game_number)
                target_word = activity['quiz_name'] or activity['game_number']
                
                # Check if they got it right
                success = any(attempt.lower() == target_word.lower() for attempt in attempts)
                
                score = 100 if success else 0
                
                response_data = {
                    'jumble_success': success,
                    'attempts_used': len(attempts),
                    'correct_word': target_word,
                    'max_attempts': 3
                }
                
                # Store jumble attempts as JSON
                student_response = json.dumps({
                    'attempts': attempts,
                    'target_word': target_word,
                    'success': success
                })
            
            # Record attendance/submission
            cursor.execute("""
                INSERT INTO attendance (student_number, activity_id, student_response, score)
                VALUES (?, ?, ?, ?)
            """, (data['student_number'], activity_id, student_response, score))
            
            conn.commit()
            
            # Update badge progress after successful submission
            try:
                _update_badge_progress_internal(data['student_number'], activity['course_code'])
                print(f"Badge progress updated for student {data['student_number']}")
            except Exception as e:
                print(f"Failed to update badge progress: {e}")
                # Don't fail the entire submission if badge update fails
            
            return jsonify({
                'message': 'Activity submitted successfully',
                **response_data
            }), 200
            
        except sqlite3.Error as e:
            return jsonify({'error': f'Database error: {str(e)}'}), 500
        finally:
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

# Get activity details for students
@app.route('/api/activities/<activity_id>', methods=['GET'])
def get_activity_details(activity_id):
    """
    Get detailed information about a specific activity
    """
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        
        # Get activity
        cursor.execute("""
            SELECT * FROM activities WHERE activity_id = ?
        """, (activity_id,))
        
        activity = cursor.fetchone()
        if not activity:
            return jsonify({'error': 'Activity not found'}), 404
        
        activity_dict = dict(activity)
        
        # Get questions for quiz activities
        if activity['activity_type'] == 'quiz':
            cursor.execute("""
                SELECT quest_text, quest_type, correct_answer
                FROM questions
                WHERE activity_id = ?
                ORDER BY quest_id
            """, (activity_id,))
            
            questions = cursor.fetchall()
            parsed_questions = []
            
            for q in questions:
                question_data = dict(q)
                
                # Parse options for multiple choice questions
                if q['quest_type'] == 'multiple_choice':
                    print(f"Processing multiple choice question: {q['quest_id']}")
                    print(f"Correct answer: {q['correct_answer']}")
                    
                    if '|' in q['correct_answer']:
                        # New format: "answer|options_json"
                        print("Using new format with stored options")
                        try:
                            parts = q['correct_answer'].split('|', 1)
                            question_data['correct_answer'] = parts[0]
                            question_data['options'] = json.loads(parts[1])
                            print(f"Parsed options: {question_data['options']}")
                        except (json.JSONDecodeError, IndexError):
                            # Fallback if parsing fails
                            print("Failed to parse stored options, using empty array")
                            question_data['options'] = []
                    else:
                        # Old format: just the correct answer, generate basic options
                        print("Using old format, generating options")
                        correct_answer = q['correct_answer'] or ''
                        question_data['correct_answer'] = correct_answer
                        
                        # Generate basic options based on the correct answer
                        if correct_answer in ['True', 'False']:
                            question_data['options'] = ['True', 'False']
                        elif correct_answer in ['Yes', 'No']:
                            question_data['options'] = ['Yes', 'No']
                        elif correct_answer and correct_answer.isdigit():
                            num = int(correct_answer)
                            question_data['options'] = [str(num), str(num + 1), str(num - 1), '0']
                        elif correct_answer:
                            # Generic options with the correct answer
                            question_data['options'] = [correct_answer, 'A', 'B', 'C']
                        else:
                            # Fallback if no correct answer
                            question_data['options'] = ['A', 'B', 'C', 'D']
                        
                        print(f"Generated options: {question_data['options']}")
                else:
                    question_data['options'] = []
                
                parsed_questions.append(question_data)
            
            activity_dict['questions'] = parsed_questions
            
            # Debug: Print the final parsed questions
            print(f"Final parsed questions for activity {activity['activity_id']}:")
            for q in parsed_questions:
                if q.get('quest_type') == 'multiple_choice':
                    print(f"  Question {q.get('quest_id')}: correct_answer='{q.get('correct_answer')}', options={q.get('options')}")
        
        # For Jumble games, get the word
        elif activity['activity_type'] == 'game':
            activity_dict['word'] = activity['quiz_name']  # Using our storage hack
        
        return jsonify(activity_dict), 200
        
    except sqlite3.Error as e:
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500
    finally:
        conn.close()

# Attendance report with filter (present/absent/all)
@app.route('/api/reports/attendance')
def attendance_report():
    course_code = request.args.get('course_code')
    activity_id = request.args.get('activity_id')
    student_number = request.args.get('student_number')  # filter by specific student
    status_filter = (request.args.get('status') or 'all').lower()  # 'present' | 'absent' | 'all'
    start_date = request.args.get('start_date')  # 'YYYY-MM-DD'
    end_date = request.args.get('end_date')      # 'YYYY-MM-DD'

    if not course_code:
        return jsonify({'error': 'course_code is required'}), 400

    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    try:
        cursor = conn.cursor()

        # All enrolled students for course (optionally filtered by student_number)
        if student_number:
            cursor.execute(
                """
                SELECT e.student_number, u.user_name AS name, u.user_email AS email
                FROM enrollments e
                JOIN users u ON u.student_number = e.student_number
                WHERE e.course_code = ? AND e.student_number = ?
                ORDER BY u.user_name
                """,
                (course_code, student_number)
            )
        else:
            cursor.execute(
                """
                SELECT e.student_number, u.user_name AS name, u.user_email AS email
                FROM enrollments e
                JOIN users u ON u.student_number = e.student_number
                WHERE e.course_code = ?
                ORDER BY u.user_name
                """,
                (course_code,)
            )
        students = cursor.fetchall()

        # Attendance map for chosen scope (activity, or date range across course)
        attendance_map = {}
        if activity_id:
            cursor.execute(
                "SELECT student_number, completed_at FROM attendance WHERE activity_id = ?",
                (activity_id,)
            )
            for row in cursor.fetchall():
                attendance_map[row['student_number']] = {
                    'attended': True,
                    'completed_at': row['completed_at']
                }
        else:
            # Filter by date range if provided, else whole course
            if start_date and end_date:
                # attendance between start and end inclusive, using activities' date_of_activity
                cursor.execute(
                    """
                    SELECT DISTINCT atd.student_number, atd.completed_at
                    FROM attendance atd
                    JOIN activities a ON a.activity_id = atd.activity_id
                    WHERE a.course_code = ?
                      AND date(a.date_of_activity) >= date(?)
                      AND date(a.date_of_activity) <= date(?)
                    """,
                    (course_code, start_date, end_date)
                )
            else:
                cursor.execute(
                    """
                    SELECT DISTINCT atd.student_number, atd.completed_at
                    FROM attendance atd
                    JOIN activities a ON a.activity_id = atd.activity_id
                    WHERE a.course_code = ?
                    """,
                    (course_code,)
                )
            for row in cursor.fetchall():
                attendance_map[row['student_number']] = {
                    'attended': True,
                    'completed_at': row['completed_at']
                }

        rows_out = []
        for s in students:
            attendance_info = attendance_map.get(s['student_number'], {'attended': False, 'completed_at': None})
            attended = attendance_info['attended']
            if status_filter == 'present' and not attended:
                continue
            if status_filter == 'absent' and attended:
                continue
            rows_out.append({
                'student_number': s['student_number'],
                'name': s['name'],
                'email': s['email'],
                'attended': attended,
                'completed_at': attendance_info['completed_at']
            })

        return jsonify({
            'course_code': course_code,
            'activity_id': activity_id,
            'status': status_filter,
            'start_date': start_date,
            'end_date': end_date,
            'attendance': rows_out
        }), 200
    except sqlite3.Error as e:
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500
    finally:
        conn.close()

# Daily attendance breakdown
@app.route('/api/reports/daily-attendance')
def daily_attendance_report():
    course_code = request.args.get('course_code')
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    
    if not course_code:
        return jsonify({'error': 'course_code is required'}), 400
    
    if not start_date or not end_date:
        return jsonify({'error': 'start_date and end_date are required'}), 400
    
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        
        # Get all enrolled students
        cursor.execute(
            """
            SELECT e.student_number, u.user_name AS name, u.user_email AS email
            FROM enrollments e
            JOIN users u ON u.student_number = e.student_number
            WHERE e.course_code = ?
            ORDER BY u.user_name
            """,
            (course_code,)
        )
        students = cursor.fetchall()
        
        # Get all activities in the date range
        cursor.execute(
            """
            SELECT activity_id, 
                   CASE WHEN activity_type = 'game' THEN game_name ELSE quiz_name END as name,
                   date_of_activity, activity_type
            FROM activities 
            WHERE course_code = ? 
            AND date(date_of_activity) >= date(?) 
            AND date(date_of_activity) <= date(?)
            ORDER BY date_of_activity
            """,
            (course_code, start_date, end_date)
        )
        activities = cursor.fetchall()
        
        # Get attendance records for these activities
        activity_ids = [a['activity_id'] for a in activities]
        if not activity_ids:
            return jsonify({
                'course_code': course_code,
                'start_date': start_date,
                'end_date': end_date,
                'students': [],
                'daily_attendance': {},
                'activities': []
            }), 200
        
        cursor.execute(
            """
            SELECT student_number, activity_id, completed_at
            FROM attendance 
            WHERE activity_id IN ({})
            """.format(','.join(['?' for _ in activity_ids])),
            activity_ids
        )
        attendance_records = cursor.fetchall()
        
        # Create attendance map: {student_number: {activity_id: completed_at}}
        attendance_map = {}
        for record in attendance_records:
            student_num = record['student_number']
            activity_id = record['activity_id']
            if student_num not in attendance_map:
                attendance_map[student_num] = {}
            attendance_map[student_num][activity_id] = record['completed_at']
        
        # Group activities by date
        daily_activities = {}
        for activity in activities:
            date_str = activity['date_of_activity']
            if date_str not in daily_activities:
                daily_activities[date_str] = []
            daily_activities[date_str].append(activity)
        
        # Create daily attendance data
        daily_attendance = {}
        for date_str, day_activities in daily_activities.items():
            daily_attendance[date_str] = {
                'activities': [dict(activity) for activity in day_activities],
                'student_attendance': {}
            }
            
            for student in students:
                student_num = student['student_number']
                attended_any = False
                attended_activities = []
                
                for activity in day_activities:
                    if (student_num in attendance_map and 
                        activity['activity_id'] in attendance_map[student_num]):
                        attended_any = True
                        attended_activities.append({
                            'activity_id': activity['activity_id'],
                            'name': activity['name'],
                            'type': activity['activity_type'],
                            'completed_at': attendance_map[student_num][activity['activity_id']]
                        })
                
                daily_attendance[date_str]['student_attendance'][student_num] = {
                    'name': student['name'],
                    'email': student['email'],
                    'attended_any': attended_any,
                    'attended_activities': attended_activities,
                    'total_activities': len(day_activities),
                    'attended_count': len(attended_activities)
                }
        
        return jsonify({
            'course_code': course_code,
            'start_date': start_date,
            'end_date': end_date,
            'students': [dict(s) for s in students],
            'daily_attendance': daily_attendance,
            'total_days': len(daily_activities)
        }), 200
        
    except sqlite3.Error as e:
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500
    finally:
        conn.close()

# At-risk students (< 60% attendance based on activity completions)
@app.route('/api/reports/at-risk')
def at_risk_students():
    course_code = request.args.get('course_code')
    threshold = float(request.args.get('threshold', 60))
    if not course_code:
        return jsonify({'error': 'course_code is required'}), 400

    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    try:
        cursor = conn.cursor()

        # Count total activities in course
        cursor.execute("SELECT COUNT(*) AS total FROM activities WHERE course_code = ?", (course_code,))
        total_activities = cursor.fetchone()[0] or 0

        # If no activities, everyone is 0% and thus at risk by definition; handle gracefully
        # Get enrolled students
        cursor.execute(
            """
            SELECT e.student_number, u.user_name AS name, u.user_email AS email
            FROM enrollments e
            JOIN users u ON u.student_number = e.student_number
            WHERE e.course_code = ?
            ORDER BY u.user_name
            """,
            (course_code,)
        )
        students = cursor.fetchall()

        # Completed counts per student
        cursor.execute(
            """
            SELECT atd.student_number, COUNT(*) AS completed
            FROM attendance atd
            JOIN activities a ON a.activity_id = atd.activity_id
            WHERE a.course_code = ?
            GROUP BY atd.student_number
            """,
            (course_code,)
        )
        completed_map = {row['student_number']: row['completed'] for row in cursor.fetchall()}

        results = []
        for s in students:
            completed = int(completed_map.get(s['student_number'], 0))
            pct = (completed / total_activities) * 100 if total_activities > 0 else 0
            if pct < threshold:
                results.append({
                    'student_number': s['student_number'],
                    'name': s['name'],
                    'email': s['email'],
                    'attendance_percentage': pct,
                    'activities_completed': completed,
                    'total_activities': total_activities
                })

        return jsonify({'course_code': course_code, 'threshold': threshold, 'at_risk': results}), 200
    except sqlite3.Error as e:
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500
    finally:
        conn.close()

# Email selected students (stub – prints/logs emails)
@app.route('/api/reports/email-students', methods=['POST'])
def email_students():
    data = request.get_json() or {}
    student_emails = data.get('emails', [])
    subject = data.get('subject', 'Attendance Notice')
    body = data.get('body', 'Please be advised regarding your attendance.')
    # In production, integrate SMTP or email service. For now, just echo back.
    sent = [{'email': e, 'status': 'queued'} for e in student_emails if e]
    return jsonify({'message': 'Emails queued (stub)', 'subject': subject, 'body': body, 'results': sent}), 200

# Student stats per course (attendance percentage, quiz average, totals)
@app.route('/api/reports/student-stats')
def student_stats():
    course_code = request.args.get('course_code')
    student_number = request.args.get('student_number')
    if not course_code or not student_number:
        return jsonify({'error': 'course_code and student_number are required'}), 400

    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    try:
        cursor = conn.cursor()

        # Totals
        cursor.execute("SELECT COUNT(*) AS total FROM activities WHERE course_code = ?", (course_code,))
        total_activities = cursor.fetchone()[0] or 0

        # Completed count
        cursor.execute(
            """
            SELECT COUNT(*) AS completed
            FROM attendance atd
            JOIN activities a ON a.activity_id = atd.activity_id
            WHERE a.course_code = ? AND atd.student_number = ?
            """,
            (course_code, student_number)
        )
        completed = cursor.fetchone()[0] or 0

        # Quiz average score
        cursor.execute(
            """
            SELECT AVG(atd.score) AS avg_score
            FROM attendance atd
            JOIN activities a ON a.activity_id = atd.activity_id
            WHERE a.course_code = ? AND atd.student_number = ? AND a.activity_type = 'quiz'
            """,
            (course_code, student_number)
        )
        avg = cursor.fetchone()[0]
        avg_quiz_score = float(avg) if avg is not None else 0.0

        # Last completed date
        cursor.execute(
            """
            SELECT MAX(atd.completed_at) as last_completed
            FROM attendance atd
            JOIN activities a ON a.activity_id = atd.activity_id
            WHERE a.course_code = ? AND atd.student_number = ?
            """,
            (course_code, student_number)
        )
        last_completed = cursor.fetchone()[0]

        attendance_pct = (completed / total_activities) * 100 if total_activities > 0 else 0

        return jsonify({
            'course_code': course_code,
            'student_number': student_number,
            'attendance_percentage': attendance_pct,
            'activities_completed': completed,
            'total_activities': total_activities,
            'average_quiz_score': avg_quiz_score,
            'last_completed_at': last_completed
        }), 200
    except sqlite3.Error as e:
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500
    finally:
        conn.close()

# Overall student attendance across all courses
@app.route('/api/reports/student-overall-attendance')
def student_overall_attendance():
    student_number = request.args.get('student_number')
    
    if not student_number:
        return jsonify({'error': 'student_number is required'}), 400
    
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        
        # Get all courses the student is enrolled in
        cursor.execute("""
            SELECT DISTINCT course_code 
            FROM enrollments 
            WHERE student_number = ?
        """, (student_number,))
        courses = cursor.fetchall()
        
        if not courses:
            return jsonify({
                'student_number': student_number,
                'overall_attendance_percentage': 0,
                'courses_attendance': [],
                'total_courses': 0
            }), 200
        
        courses_attendance = []
        total_attended = 0
        total_activities = 0
        
        for course in courses:
            course_code = course['course_code']
            
            # Get total activities for this course
            cursor.execute("""
                SELECT COUNT(*) as total
                FROM activities 
                WHERE course_code = ?
            """, (course_code,))
            course_total = cursor.fetchone()[0]
            
            # Get completed activities for this course
            cursor.execute("""
                SELECT COUNT(DISTINCT a.activity_id) as completed
                FROM activities a
                JOIN attendance att ON a.activity_id = att.activity_id
                WHERE a.course_code = ? AND att.student_number = ?
            """, (course_code, student_number))
            course_completed = cursor.fetchone()[0]
            
            course_attendance = (course_completed / course_total * 100) if course_total > 0 else 0
            courses_attendance.append({
                'course_code': course_code,
                'attendance_percentage': round(course_attendance, 1),
                'activities_completed': course_completed,
                'total_activities': course_total
            })
            
            total_attended += course_completed
            total_activities += course_total
        
        overall_attendance = (total_attended / total_activities * 100) if total_activities > 0 else 0
        
        return jsonify({
            'student_number': student_number,
            'overall_attendance_percentage': round(overall_attendance, 1),
            'courses_attendance': courses_attendance,
            'total_courses': len(courses),
            'total_activities_completed': total_attended,
            'total_activities_available': total_activities
        }), 200
        
    except sqlite3.Error as e:
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500
    finally:
        conn.close()

# Course statistics for lecturers (average attendance across all students)
@app.route('/api/reports/course-statistics')
def course_statistics():
    course_code = request.args.get('course_code')
    
    if not course_code:
        return jsonify({'error': 'course_code is required'}), 400
    
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        
        # Get all students enrolled in this course
        cursor.execute("""
            SELECT student_number 
            FROM enrollments 
            WHERE course_code = ?
        """, (course_code,))
        students = cursor.fetchall()
        
        if not students:
            return jsonify({
                'course_code': course_code,
                'average_attendance_percentage': 0,
                'total_students': 0,
                'total_activities': 0
            }), 200
        
        # Get total activities for this course
        cursor.execute("""
            SELECT COUNT(*) as total
            FROM activities 
            WHERE course_code = ?
        """, (course_code,))
        total_activities = cursor.fetchone()[0]
        
        if total_activities == 0:
            return jsonify({
                'course_code': course_code,
                'average_attendance_percentage': 0,
                'total_students': len(students),
                'total_activities': 0
            }), 200
        
        # Calculate attendance for each student
        student_attendances = []
        for student in students:
            student_number = student['student_number']
            
            # Get completed activities for this student
            cursor.execute("""
                SELECT COUNT(DISTINCT a.activity_id) as completed
                FROM activities a
                JOIN attendance att ON a.activity_id = att.activity_id
                WHERE a.course_code = ? AND att.student_number = ?
            """, (course_code, student_number))
            completed = cursor.fetchone()[0]
            
            attendance_percentage = (completed / total_activities * 100) if total_activities > 0 else 0
            student_attendances.append(attendance_percentage)
        
        # Calculate average attendance
        average_attendance = sum(student_attendances) / len(student_attendances) if student_attendances else 0
        
        return jsonify({
            'course_code': course_code,
            'average_attendance_percentage': round(average_attendance, 1),
            'total_students': len(students),
            'total_activities': total_activities,
            'student_attendances': [round(att, 1) for att in student_attendances]
        }), 200
        
    except sqlite3.Error as e:
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500
    finally:
        conn.close()

# Activity completion status for a student
@app.route('/api/activities/<activity_id>/completion-status/<student_number>', methods=['GET'])
def get_activity_completion_status(activity_id, student_number):
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    try:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT completed_at, score
            FROM attendance
            WHERE activity_id = ? AND student_number = ?
        """, (activity_id, student_number))
        row = cursor.fetchone()
        if row:
            return jsonify({'completed': True, 'completed_at': row['completed_at'], 'score': row['score']}), 200
        return jsonify({'completed': False}), 200
    except sqlite3.Error as e:
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500
    finally:
        conn.close()

# Student completed activities list (optionally by course)
@app.route('/api/students/<student_number>/completed-activities', defaults={'course_code': None}, methods=['GET'])
@app.route('/api/students/<student_number>/completed-activities/<course_code>', methods=['GET'])
def get_student_completed_activities(student_number, course_code):
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    try:
        cursor = conn.cursor()
        if course_code:
            cursor.execute(
                """
                SELECT a.activity_id,
                       COALESCE(a.quiz_name, a.game_name) AS activity_name,
                       a.activity_type,
                       a.date_of_activity,
                       atd.completed_at,
                       COALESCE(atd.score, 0) AS score
                FROM attendance atd
                JOIN activities a ON a.activity_id = atd.activity_id
                WHERE atd.student_number = ? AND a.course_code = ?
                ORDER BY atd.completed_at DESC
                """,
                (student_number, course_code)
            )
        else:
            cursor.execute(
                """
                SELECT a.activity_id,
                       COALESCE(a.quiz_name, a.game_name) AS activity_name,
                       a.activity_type,
                       a.date_of_activity,
                       atd.completed_at,
                       COALESCE(atd.score, 0) AS score
                FROM attendance atd
                JOIN activities a ON a.activity_id = atd.activity_id
                WHERE atd.student_number = ?
                ORDER BY atd.completed_at DESC
                """,
                (student_number,)
            )
        rows = cursor.fetchall()
        return jsonify({'completed_activities': [dict(r) for r in rows]}), 200
    except sqlite3.Error as e:
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500
    finally:
        conn.close()

# Quiz answers for a student
@app.route('/api/activities/<activity_id>/answers', methods=['GET'])
def get_quiz_answers(activity_id):
    student_number = request.args.get('student_number')
    if not student_number:
        return jsonify({'error': 'student_number is required'}), 400
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    try:
        cursor = conn.cursor()
        # Ensure activity is a quiz
        cursor.execute("SELECT activity_type, quiz_name FROM activities WHERE activity_id = ?", (activity_id,))
        act = cursor.fetchone()
        if not act:
            return jsonify({'error': 'Activity not found'}), 404
        if act['activity_type'] != 'quiz':
            return jsonify({'error': 'Answers available for quizzes only'}), 400
        quiz_name = act['quiz_name']

        # Get student's submission
        cursor.execute(
            "SELECT student_response, completed_at, score FROM attendance WHERE activity_id = ? AND student_number = ?",
            (activity_id, student_number)
        )
        att = cursor.fetchone()
        if not att:
            return jsonify({'error': 'Submission not found'}), 404
        try:
            student_answers = json.loads(att['student_response']) if att['student_response'] else []
        except Exception:
            student_answers = []

        # Get questions and correct answers
        cursor.execute(
            """
            SELECT quest_text, quest_type, correct_answer
            FROM questions
            WHERE activity_id = ?
            ORDER BY quest_id
            """,
            (activity_id,)
        )
        questions = cursor.fetchall()
        total = len(questions)
        correct = 0
        questions_out = []
        for idx, q in enumerate(questions):
            student_ans = student_answers[idx] if idx < len(student_answers) else None
            
            # Parse correct answer to get just the answer part (not the options)
            correct_answer = q['correct_answer']
            options = []
            
            if '|' in correct_answer:
                # New format: "answer|options_json" - extract both answer and options
                try:
                    parts = correct_answer.split('|', 1)
                    correct_answer = parts[0]
                    options = json.loads(parts[1])
                except (json.JSONDecodeError, IndexError):
                    # Fallback if parsing fails
                    options = []
            else:
                # Old format: just the correct answer, generate basic options
                if q['quest_type'] == 'multiple_choice':
                    if correct_answer in ['True', 'False']:
                        options = ['True', 'False']
                    elif correct_answer in ['Yes', 'No']:
                        options = ['Yes', 'No']
                    elif correct_answer and correct_answer.isdigit():
                        num = int(correct_answer)
                        options = [str(num), str(num + 1), str(num - 1), '0']
                    elif correct_answer:
                        options = [correct_answer, 'A', 'B', 'C']
                    else:
                        options = ['A', 'B', 'C', 'D']
            
            is_correct = (student_ans == correct_answer)
            if is_correct:
                correct += 1
            questions_out.append({
                'question_number': idx + 1,
                'question_text': q['quest_text'],
                'quest_type': q['quest_type'],
                'correct_answer': correct_answer,  # Use the parsed answer, not the raw format
                'student_answer': student_ans,
                'is_correct': is_correct,
                'options': options
            })
        score_pct = (correct / total) * 100 if total > 0 else 0
        return jsonify({
            'quiz_name': quiz_name,
            'correct_answers': correct,
            'total_questions': total,
            'score_percentage': score_pct,
            'questions': questions_out
        }), 200
    except sqlite3.Error as e:
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500
    finally:
        conn.close()

def recalculate_quiz_scores(activity_id, cursor):
    """
    Recalculate all student scores for a quiz when answers are changed
    """
    try:
        # Get all student submissions for this activity
        cursor.execute("""
            SELECT student_number, student_response, id 
            FROM attendance 
            WHERE activity_id = ? AND student_response IS NOT NULL
        """, (activity_id,))
        
        submissions = cursor.fetchall()
        
        # Get the new correct answers
        cursor.execute("""
            SELECT correct_answer FROM questions 
            WHERE activity_id = ? ORDER BY quest_id
        """, (activity_id,))
        
        correct_answers = [row['correct_answer'] for row in cursor.fetchall()]
        
        if not correct_answers:
            return  # No questions to recalculate
        
        # Recalculate each submission
        for submission in submissions:
            try:
                student_answers = json.loads(submission['student_response']) if submission['student_response'] else []
                
                # Calculate new score
                correct_count = 0
                for i, correct_answer in enumerate(correct_answers):
                    # Parse correct answer to get just the answer part (not the options)
                    parsed_answer = correct_answer
                    if '|' in correct_answer:
                        # New format: "answer|options_json" - extract just the answer
                        parsed_answer = correct_answer.split('|')[0]
                    
                    if i < len(student_answers) and student_answers[i] == parsed_answer:
                        correct_count += 1
                
                new_score = (correct_count / len(correct_answers)) * 100
                
                # Update the score in the database
                cursor.execute("""
                    UPDATE attendance 
                    SET score = ? 
                    WHERE id = ?
                """, (new_score, submission['id']))
                
            except (json.JSONDecodeError, IndexError) as e:
                # Skip invalid submissions
                print(f"Warning: Could not recalculate score for submission {submission['id']}: {e}")
                continue
                
    except Exception as e:
        print(f"Error recalculating quiz scores: {e}")

def recalculate_jumble_scores(activity_id, cursor, new_target_word):
    """
    Recalculate all student scores for a jumble game when the target word changes
    """
    try:
        # Get all student submissions for this activity
        cursor.execute("""
            SELECT student_number, student_response, id 
            FROM attendance 
            WHERE activity_id = ? AND student_response IS NOT NULL
        """, (activity_id,))
        
        submissions = cursor.fetchall()
        
        # Recalculate each submission
        for submission in submissions:
            try:
                response_data = json.loads(submission['student_response']) if submission['student_response'] else {}
                attempts = response_data.get('jumble_attempts', [])
                
                # Check if any attempt matches the new target word
                success = any(attempt.lower() == new_target_word.lower() for attempt in attempts)
                new_score = 100 if success else 0
                
                # Update the score in the database
                cursor.execute("""
                    UPDATE attendance 
                    SET score = ? 
                    WHERE id = ?
                """, (new_score, submission['id']))
                
            except (json.JSONDecodeError, KeyError) as e:
                # Skip invalid submissions
                print(f"Warning: Could not recalculate jumble score for submission {submission['id']}: {e}")
                continue
                
    except Exception as e:
        print(f"Error recalculating jumble scores: {e}")

# Edit activity and Reopen activity
@app.route('/api/activities/<activity_id>', methods=['PUT'])
def edit_activity(activity_id):
    data = request.get_json() or {}
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    try:
        cursor = conn.cursor()
        # Fetch existing
        cursor.execute("SELECT * FROM activities WHERE activity_id = ?", (activity_id,))
        act = cursor.fetchone()
        if not act:
            return jsonify({'error': 'Activity not found'}), 404

        # Update main activity table
        activity_updates = []
        activity_params = []
        
        if 'name' in data:
            # Update the correct name field based on activity type
            if act['activity_type'] == 'quiz':
                activity_updates.append('quiz_name = ?')
            else:  # game
                activity_updates.append('game_name = ?')
            activity_params.append(data['name'])
        
        if 'date_of_activity' in data:
            activity_updates.append('date_of_activity = ?')
            activity_params.append(data['date_of_activity'])

        if activity_updates:
            sql = f"UPDATE activities SET {', '.join(activity_updates)} WHERE activity_id = ?"
            activity_params.append(activity_id)
            cursor.execute(sql, tuple(activity_params))

        # Update specific activity type fields in the activities table
        if act['activity_type'] == 'quiz':
            quiz_updates = []
            quiz_params = []
            
            if 'name' in data:
                quiz_updates.append('quiz_name = ?')
                quiz_params.append(data['name'])
            
            if 'number_of_questions' in data:
                quiz_updates.append('number_of_questions = ?')
                quiz_params.append(int(data['number_of_questions']))

            if quiz_updates:
                sql = f"UPDATE activities SET {', '.join(quiz_updates)} WHERE activity_id = ?"
                quiz_params.append(activity_id)
                cursor.execute(sql, tuple(quiz_params))

            # If quiz questions provided, replace them
            if 'questions' in data:
                cursor.execute("DELETE FROM questions WHERE activity_id = ?", (activity_id,))
                for i, q in enumerate(data['questions']):
                    quest_id = f"Q{activity_id}{i}"
                    # Store options as JSON for multiple choice questions
                    if q.get('type') == 'multiple_choice' and 'options' in q and q.get('options'):
                        # Filter out empty options
                        valid_options = [opt for opt in q.get('options', []) if opt and opt.strip()]
                        if valid_options:
                            options_json = json.dumps(valid_options)
                            correct_answer = q.get('answer', '')
                            # Store as: "answer|options_json"
                            combined_answer = f"{correct_answer}|{options_json}"
                        else:
                            combined_answer = q.get('answer', '')
                    else:
                        combined_answer = q.get('answer', '')
                    
                    cursor.execute(
                        """
                        INSERT INTO questions (quest_id, activity_id, quest_text, quest_type, correct_answer)
                        VALUES (?, ?, ?, ?, ?)
                        """,
                        (quest_id, activity_id, q.get('text',''), q.get('type','multiple_choice'), combined_answer)
                    )
        else:  # unscramble/game
            game_updates = []
            game_params = []
            
            if 'name' in data:
                game_updates.append('game_name = ?')
                game_params.append(data['name'])
            
            if 'word' in data:
                word = data['word'].strip().lower()
                if len(word) < 3 or len(word) > 15:
                    return jsonify({'error': 'Word must be 3-15 letters long'}), 400
                if not word.isalpha():
                    return jsonify({'error': 'Word must contain only letters'}), 400
                # Store the jumble word in quiz_name to avoid UNIQUE constraint on game_number
                game_updates.append('quiz_name = ?')
                game_params.append(word)

            if game_updates:
                sql = f"UPDATE activities SET {', '.join(game_updates)} WHERE activity_id = ?"
                game_params.append(activity_id)
                cursor.execute(sql, tuple(game_params))

        # If quiz questions were updated, recalculate all student scores
        if act['activity_type'] == 'quiz' and 'questions' in data:
            recalculate_quiz_scores(activity_id, cursor)
        
        # If jumble word was updated, recalculate all student scores
        elif act['activity_type'] == 'game' and 'word' in data:
            recalculate_jumble_scores(activity_id, cursor, data['word'])
        
        conn.commit()
        return jsonify({'message': 'Activity updated'}), 200
    except sqlite3.Error as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500
    finally:
        conn.close()

# Manual score recalculation endpoint
@app.route('/api/activities/<activity_id>/recalculate-scores', methods=['POST'])
def recalculate_activity_scores(activity_id):
    """
    Manually recalculate all student scores for an activity
    Useful when answers are changed or for data integrity
    """
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        
        # Get activity type
        cursor.execute("SELECT activity_type FROM activities WHERE activity_id = ?", (activity_id,))
        activity = cursor.fetchone()
        if not activity:
            return jsonify({'error': 'Activity not found'}), 404
        
        if activity['activity_type'] == 'quiz':
            recalculate_quiz_scores(activity_id, cursor)
        elif activity['activity_type'] == 'game':
            # Get the current target word
            cursor.execute("SELECT quiz_name FROM activities WHERE activity_id = ?", (activity_id,))
            target_word = cursor.fetchone()['quiz_name']
            if target_word:
                recalculate_jumble_scores(activity_id, cursor, target_word)
        
        conn.commit()
        return jsonify({'message': 'Scores recalculated successfully'}), 200
        
    except Exception as e:
        return jsonify({'error': f'Failed to recalculate scores: {str(e)}'}), 500
    finally:
        conn.close()

# Get activity details for editing
@app.route('/api/activities/<activity_id>/details', methods=['GET'])
def get_activity_edit_details(activity_id):
    print(f"DEBUG: Getting activity details for ID: {activity_id}")
    conn = get_db_connection()
    if conn is None:
        print("DEBUG: Database connection failed")
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        
        # Get basic activity info
        cursor.execute("SELECT * FROM activities WHERE activity_id = ?", (activity_id,))
        activity = cursor.fetchone()
        print(f"DEBUG: Found activity: {activity}")
        if not activity:
            print(f"DEBUG: Activity not found for ID: {activity_id}")
            # Let's see what activities exist
            cursor.execute("SELECT activity_id, CASE WHEN activity_type = 'game' THEN game_name ELSE quiz_name END as name FROM activities LIMIT 5")
            activities = cursor.fetchall()
            print(f"DEBUG: Available activities: {[a['activity_id'] for a in activities]}")
            return jsonify({'error': 'Activity not found'}), 404
        
        # Format date for HTML date input (YYYY-MM-DD)
        date_str = activity['date_of_activity']
        if date_str and ' ' in date_str:
            date_str = date_str.split(' ')[0]  # Remove time part
        
        result = {
            'activity_id': activity['activity_id'],
            'name': activity['game_name'] if activity['activity_type'] == 'game' else activity['quiz_name'],
            'activity_type': activity['activity_type'],
            'date_of_activity': date_str,
            'course_code': activity['course_code']
        }
        
        if activity['activity_type'] == 'quiz':
            # Get quiz details
            cursor.execute("SELECT * FROM quizzes WHERE activity_id = ?", (activity_id,))
            quiz = cursor.fetchone()
            if quiz:
                result['quiz_name'] = quiz['quiz_name']
                result['number_of_questions'] = quiz['number_of_questions']
            
            # Get questions
            cursor.execute("SELECT * FROM questions WHERE activity_id = ? ORDER BY quest_id", (activity_id,))
            questions = cursor.fetchall()
            result['questions'] = []
            
            for q in questions:
                question_data = {
                    'text': q['quest_text'],
                    'type': q['quest_type'],
                    'answer': q['correct_answer']
                }
                
                # Parse options if it's multiple choice
                if q['quest_type'] == 'multiple_choice' and q['options']:
                    try:
                        question_data['options'] = json.loads(q['options'])
                    except:
                        question_data['options'] = ['', '', '', '']
                else:
                    question_data['options'] = []
                
                result['questions'].append(question_data)
        
        else:  # unscramble/game
            # Game details are stored directly in activities table
            result['game_name'] = activity['game_name']
            # Prefer quiz_name (new storage), fallback to game_number (legacy), default to 'JUMBLE'
            result['word'] = activity['quiz_name'] or activity['game_number'] or 'JUMBLE'
        
        return jsonify(result), 200
        
    except sqlite3.Error as e:
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500
    finally:
        conn.close()

@app.route('/api/activities/<activity_id>/reopen', methods=['POST'])
def reopen_activity(activity_id):
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    try:
        cursor = conn.cursor()
        # Delete all submissions for this activity
        cursor.execute("DELETE FROM attendance WHERE activity_id = ?", (activity_id,))
        # Mark activity as not completed (if it uses this flag)
        cursor.execute("UPDATE activities SET activity_completed = 0 WHERE activity_id = ?", (activity_id,))
        conn.commit()
        return jsonify({'message': 'Activity reopened and all submissions cleared'}), 200
    except sqlite3.Error as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500
    finally:
        conn.close()

# Debug endpoint to check users
@app.route('/api/debug/users', methods=['GET'])
def debug_users():
    """Debug endpoint to see what users exist"""
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT user_name, user_type, user_password FROM users LIMIT 10")
        users = cursor.fetchall()
        
        user_list = []
        for user in users:
            user_list.append({
                'username': user['user_name'],
                'type': user['user_type'],
                'password': user['user_password'][:10] + '...' if len(user['user_password']) > 10 else user['user_password']
            })
        
        return jsonify({'users': user_list}), 200
        
    except sqlite3.Error as e:
        return jsonify({'error': f'Database error: {str(e)}'}), 500
    finally:
        conn.close()

# Create a simple test user for login
def create_test_user():
    """Create a simple test user for login testing"""
    conn = get_db_connection()
    if conn is None:
        print("Failed to connect to database")
        return
    
    try:
        cursor = conn.cursor()
        
        # Create a test lecturer
        cursor.execute(
            """INSERT OR REPLACE INTO users 
               (user_id, user_name, user_email, user_password, user_type, lecturer_id) 
               VALUES (?, ?, ?, ?, ?, ?)""",
            ('LECT001', 'lecturer', 'lecturer@test.com', 'password123', 'lecturer', 'LECT001')
        )
        
        # Create a test student
        cursor.execute(
            """INSERT OR REPLACE INTO users 
               (user_id, user_name, user_email, user_password, user_type, student_number) 
               VALUES (?, ?, ?, ?, ?, ?)""",
            ('STU001', 'student', 'student@test.com', 'password123', 'student', 'STU001')
        )
        
        # Enroll student in CS101
        cursor.execute(
            """INSERT OR REPLACE INTO enrollments (student_number, course_code) 
               VALUES (?, ?)""",
            ('STU001', 'CS101')
        )
        
        conn.commit()
        print("✅ Created test users: lecturer/password123 and student/password123")
        
    except Exception as e:
        print(f"Error creating test users: {e}")
    finally:
        conn.close()

# Test data population function
def populate_test_data():
    """Create test activities and student completions for demonstration"""
    conn = get_db_connection()
    if conn is None:
        print("Failed to connect to database")
        return
    
    try:
        cursor = conn.cursor()
        
        # Get some student numbers
        cursor.execute("SELECT student_number FROM students LIMIT 20")
        students = [row[0] for row in cursor.fetchall()]
        
        if not students:
            print("No students found. Please ensure students are enrolled first.")
            return
        
        # Create test activities for the past week
        from datetime import datetime, timedelta
        import random
        
        test_activities = [
            {
                'name': 'Week 1 Quiz: Introduction to Programming',
                'type': 'quiz',
                'date': (datetime.now() - timedelta(days=6)).strftime('%Y-%m-%d'),
                'questions': [
                    {
                        'text': 'What is a variable in programming?',
                        'type': 'multiple_choice',
                        'answer': 'A storage location with a name',
                        'options': ['A storage location with a name', 'A function', 'A loop', 'A comment']
                    },
                    {
                        'text': 'Which keyword is used to declare a variable in Python?',
                        'type': 'multiple_choice', 
                        'answer': 'No keyword needed',
                        'options': ['var', 'let', 'No keyword needed', 'declare']
                    },
                    {
                        'text': 'What does the print() function do?',
                        'type': 'text',
                        'answer': 'Displays output to the console',
                        'options': []
                    }
                ]
            },
            {
                'name': 'Week 1 Game: Code Unscramble',
                'type': 'game',
                'date': (datetime.now() - timedelta(days=6)).strftime('%Y-%m-%d'),
                'word': 'FUNCTION'
            },
            {
                'name': 'Week 2 Quiz: Data Types and Variables',
                'type': 'quiz',
                'date': (datetime.now() - timedelta(days=5)).strftime('%Y-%m-%d'),
                'questions': [
                    {
                        'text': 'What data type is 42?',
                        'type': 'multiple_choice',
                        'answer': 'Integer',
                        'options': ['String', 'Integer', 'Float', 'Boolean']
                    },
                    {
                        'text': 'What data type is "Hello"?',
                        'type': 'multiple_choice',
                        'answer': 'String',
                        'options': ['String', 'Integer', 'Float', 'Boolean']
                    }
                ]
            },
            {
                'name': 'Week 2 Game: Algorithm Unscramble',
                'type': 'game',
                'date': (datetime.now() - timedelta(days=5)).strftime('%Y-%m-%d'),
                'word': 'BUBBLESORT'
            },
            {
                'name': 'Week 3 Quiz: Control Structures',
                'type': 'quiz',
                'date': (datetime.now() - timedelta(days=4)).strftime('%Y-%m-%d'),
                'questions': [
                    {
                        'text': 'What does an if statement do?',
                        'type': 'multiple_choice',
                        'answer': 'Executes code conditionally',
                        'options': ['Executes code conditionally', 'Loops code', 'Defines a function', 'Imports a module']
                    },
                    {
                        'text': 'How many times does a for loop run?',
                        'type': 'text',
                        'answer': 'Depends on the iterable',
                        'options': []
                    }
                ]
            },
            {
                'name': 'Week 3 Game: Logic Unscramble',
                'type': 'game',
                'date': (datetime.now() - timedelta(days=4)).strftime('%Y-%m-%d'),
                'word': 'CONDITION'
            },
            {
                'name': 'Week 4 Quiz: Functions and Modules',
                'type': 'quiz',
                'date': (datetime.now() - timedelta(days=3)).strftime('%Y-%m-%d'),
                'questions': [
                    {
                        'text': 'What keyword defines a function in Python?',
                        'type': 'multiple_choice',
                        'answer': 'def',
                        'options': ['function', 'def', 'define', 'func']
                    },
                    {
                        'text': 'What does return do in a function?',
                        'type': 'text',
                        'answer': 'Sends a value back to the caller',
                        'options': []
                    }
                ]
            },
            {
                'name': 'Week 4 Game: Module Unscramble',
                'type': 'game',
                'date': (datetime.now() - timedelta(days=3)).strftime('%Y-%m-%d'),
                'word': 'LIBRARY'
            },
            {
                'name': 'Week 5 Quiz: Object-Oriented Programming',
                'type': 'quiz',
                'date': (datetime.now() - timedelta(days=2)).strftime('%Y-%m-%d'),
                'questions': [
                    {
                        'text': 'What is a class in OOP?',
                        'type': 'multiple_choice',
                        'answer': 'A blueprint for creating objects',
                        'options': ['A blueprint for creating objects', 'A function', 'A variable', 'A loop']
                    }
                ]
            },
            {
                'name': 'Week 5 Game: OOP Unscramble',
                'type': 'game',
                'date': (datetime.now() - timedelta(days=2)).strftime('%Y-%m-%d'),
                'word': 'INHERITANCE'
            }
        ]
        
        print(f"Creating {len(test_activities)} test activities...")
        
        for i, activity in enumerate(test_activities):
            # Create activity
            activity_id = f"TEST{i+1:03d}"
            cursor.execute(
                """INSERT OR REPLACE INTO activities 
                   (activity_id, course_code, activity_type, name, date_of_activity, created_at) 
                   VALUES (?, ?, ?, ?, ?, ?)""",
                (activity_id, 'CS101', activity['type'], activity['name'], activity['date'], datetime.now().isoformat())
            )
            
            if activity['type'] == 'quiz':
                # Create quiz
                cursor.execute(
                    """INSERT OR REPLACE INTO quizzes 
                       (activity_id, quiz_name, number_of_questions, quiz_random_password) 
                       VALUES (?, ?, ?, ?)""",
                    (activity_id, activity['name'], len(activity['questions']), f"QUIZ{i+1:03d}")
                )
                
                # Create questions
                for j, question in enumerate(activity['questions']):
                    quest_id = f"Q{activity_id}{j}"
                    cursor.execute(
                        """INSERT OR REPLACE INTO questions 
                           (quest_id, activity_id, quest_text, quest_type, correct_answer) 
                           VALUES (?, ?, ?, ?, ?)""",
                        (quest_id, activity_id, question['text'], question['type'], 
                         question['answer'])
                    )
            else:
                # Unscramble game data is already stored in activities table
                # No separate table needed
                pass
            
            # Create student completions (randomly select 70-90% of students)
            completion_rate = random.uniform(0.7, 0.9)
            num_completions = int(len(students) * completion_rate)
            selected_students = random.sample(students, num_completions)
            
            for student_num in selected_students:
                # Random completion time within the activity date
                activity_date = datetime.strptime(activity['date'], '%Y-%m-%d')
                completion_time = activity_date.replace(
                    hour=random.randint(9, 16), 
                    minute=random.randint(0, 59),
                    second=random.randint(0, 59)
                )
                
                if activity['type'] == 'quiz':
                    # Random score between 60-100
                    score = random.randint(60, 100)
                    cursor.execute(
                        """INSERT OR REPLACE INTO attendance 
                           (student_number, activity_id, score, completed_at) 
                           VALUES (?, ?, ?, ?)""",
                        (student_num, activity_id, score, completion_time.isoformat())
                    )
                else:
                    # Unscramble game - random attempts (1-3)
                    attempts = random.randint(1, 3)
                    score = 100 if attempts == 1 else (80 if attempts == 2 else 60)
                    cursor.execute(
                        """INSERT OR REPLACE INTO attendance 
                           (student_number, activity_id, score, completed_at) 
                           VALUES (?, ?, ?, ?)""",
                        (student_num, activity_id, score, completion_time.isoformat())
                    )
        
        conn.commit()
        print(f"✅ Created {len(test_activities)} test activities with student completions")
        print(f"📊 Students: {len(students)}")
        print(f"📅 Date range: {(datetime.now() - timedelta(days=6)).strftime('%Y-%m-%d')} to {datetime.now().strftime('%Y-%m-%d')}")
        
    except Exception as e:
        print(f"Error creating test data: {e}")
    finally:
        conn.close()

@app.route('/api/garden/<course_code>/<student_number>', methods=['GET'])
def get_garden_data(course_code, student_number):
    """
    Get garden data for a specific student in a course
    Uses structured 3x4 grid positioning instead of random placement
    """
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        import datetime
        import time
        
        # Optional course window via query params
        start_date_param = request.args.get('start_date')  # YYYY-MM-DD (course start)
        end_date_param = request.args.get('end_date')      # YYYY-MM-DD (course end)
        
        # Determine anchor current week within course window (or today if none provided)
        today = datetime.date.today()
        if start_date_param and end_date_param:
            try:
                course_start = datetime.datetime.strptime(start_date_param, '%Y-%m-%d').date()
                course_end = datetime.datetime.strptime(end_date_param, '%Y-%m-%d').date()
            except ValueError:
                return jsonify({'error': 'Invalid start_date or end_date format; expected YYYY-MM-DD'}), 400
            # Clamp today to course range to avoid showing weeks outside the course
            if today < course_start:
                today = course_start
            elif today > course_end:
                today = course_end
        
        # Get current week start (Monday)
        days_since_monday = today.weekday()
        current_week_start = today - datetime.timedelta(days=days_since_monday)
        current_week_end = current_week_start + datetime.timedelta(days=6)
        
        # Convert to strings for SQL queries
        current_week_start_str = current_week_start.strftime('%Y-%m-%d')
        current_week_end_str = current_week_end.strftime('%Y-%m-%d')
        
        # Get activities completed this week for the current seed
        cursor.execute("""
            SELECT COUNT(*) as completed_activities
            FROM attendance atd
            JOIN activities act ON atd.activity_id = act.activity_id
            WHERE atd.student_number = ? 
            AND act.course_code = ?
            AND DATE(atd.completed_at) >= ?
            AND DATE(atd.completed_at) <= ?
        """, (student_number, course_code, current_week_start_str, current_week_end_str))
        
        current_week_activities = cursor.fetchone()['completed_activities'] or 0
        
        # Define seed requirements
        activities_needed_per_week = 4  # Configurable threshold
        
        # Determine seed type based on course or deterministic selection
        seed_types = ['Bonsai', 'Cactus', 'Chilli', 'Daisies', 'Orchid', 'Roses']
        import hashlib
        seed_hash = hashlib.md5(f"{course_code}_{student_number}_{current_week_start_str}".encode()).hexdigest()
        seed_index = int(seed_hash, 16) % len(seed_types)
        current_seed_type = seed_types[seed_index]
        
        # Build current week seed data
        current_week_seed = {
            'seedType': current_seed_type,
            'activitiesCompleted': current_week_activities,
            'activitiesNeeded': activities_needed_per_week,
            'weekStart': current_week_start_str,
            'weekEnd': current_week_end_str
        }
        
        # Define 3x4 grid positions in the center of the garden
        # These coordinates are based on avoiding bushes and staying in the grassy area
        # Positions fill left-to-right, top-to-bottom (chronological order)
        grid_positions = [
            # Row 1 (top)
            {'x': 35, 'y': 25},  # Position 1
            {'x': 50, 'y': 25},  # Position 2
            {'x': 65, 'y': 25},  # Position 3
            # Row 2
            {'x': 35, 'y': 40},  # Position 4
            {'x': 50, 'y': 40},  # Position 5
            {'x': 65, 'y': 40},  # Position 6
            # Row 3
            {'x': 35, 'y': 55},  # Position 7
            {'x': 50, 'y': 55},  # Position 8
            {'x': 65, 'y': 55},  # Position 9
            # Row 4 (bottom)
            {'x': 35, 'y': 70},  # Position 10
            {'x': 50, 'y': 70},  # Position 11
            {'x': 65, 'y': 70},  # Position 12
        ]
        
        # Get weekly progress for past weeks (up to 12 course weeks for full grid)
        weekly_progress = []
        garden_plants = []
        
        # Track which grid positions are used (start with position 0 for most recent)
        grid_index = 0
        
        # Determine how many weeks to iterate: default 12, but when course window provided, compute weeks between
        total_weeks = 12
        course_start_str = None
        course_end_str = None
        if start_date_param and end_date_param:
            course_start = datetime.datetime.strptime(start_date_param, '%Y-%m-%d').date()
            course_end = datetime.datetime.strptime(end_date_param, '%Y-%m-%d').date()
            course_start_str = course_start.strftime('%Y-%m-%d')
            course_end_str = course_end.strftime('%Y-%m-%d')
            # Number of ISO weeks inclusive between course_start's Monday and course_end's Sunday
            course_start_monday = course_start - datetime.timedelta(days=course_start.weekday())
            course_end_sunday = course_end + datetime.timedelta(days=(6 - course_end.weekday()))
            total_days = (course_end_sunday - course_start_monday).days + 1
            computed_weeks = max(1, (total_days + 6) // 7)
            total_weeks = min(12, computed_weeks)
        
        for week_offset in range(1, total_weeks + 1):  # Iterate past course weeks only
            if grid_index >= len(grid_positions):
                break
                
            week_start = current_week_start - datetime.timedelta(weeks=week_offset)
            week_end = week_start + datetime.timedelta(days=6)
            week_start_str = week_start.strftime('%Y-%m-%d')
            week_end_str = week_end.strftime('%Y-%m-%d')
            
            # If course window provided, skip weeks that fall completely outside
            if course_start_str and course_end_str:
                if week_end < course_start or week_start > course_end:
                    continue
            
            # Get activities completed that week
            cursor.execute("""
                SELECT COUNT(*) as completed_activities
                FROM attendance atd
                JOIN activities act ON atd.activity_id = act.activity_id
                WHERE atd.student_number = ? 
                AND act.course_code = ?
                AND DATE(atd.completed_at) >= ?
                AND DATE(atd.completed_at) <= ?
            """, (student_number, course_code, week_start_str, week_end_str))
            
            week_activities = cursor.fetchone()['completed_activities'] or 0
            plant_grown = week_activities >= activities_needed_per_week
            
            # Determine plant type for that week
            week_seed_hash = hashlib.md5(f"{course_code}_{student_number}_{week_start_str}".encode()).hexdigest()
            week_seed_index = int(week_seed_hash, 16) % len(seed_types)
            week_plant_type = seed_types[week_seed_index] if plant_grown else 'DeadPlant2'
            
            # Add to weekly progress
            weekly_progress.append({
                'week': week_start_str,
                'plantType': week_plant_type,
                'grown': plant_grown,
                'activitiesCompleted': week_activities,
                'activitiesNeeded': activities_needed_per_week,
                'gridPosition': grid_index + 1,
                'weekOffset': week_offset
            })
            
            # Add to garden plants with structured grid position
            position = grid_positions[grid_index]
            
            garden_plants.append({
                'id': grid_index + 1,
                'plantType': week_plant_type,
                'position': position,
                'grown': plant_grown,
                'weekStart': week_start_str,
                'gridPosition': grid_index + 1,
                'weekOffset': week_offset
            })
            
            grid_index += 1
        
        # Sort by grid position (chronological order - position 1 is most recent week)
        weekly_progress.sort(key=lambda x: x['gridPosition'])
        garden_plants.sort(key=lambda x: x['gridPosition'])
        
        return jsonify({
            'currentWeekSeed': current_week_seed,
            'weeklyProgress': weekly_progress[:12],  # Show last 8 weeks in history
            'gardenPlants': garden_plants,
            'gridInfo': {
                'totalPositions': len(grid_positions),
                'usedPositions': len(garden_plants),
                'gridLayout': '3x4'
            },
            'stats': {
                'totalWeeksTracked': len(weekly_progress),
                'plantsGrown': len([p for p in garden_plants if p['grown']]),
                'currentWeekProgress': min((current_week_activities / activities_needed_per_week) * 100, 100)
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Failed to load garden data: {str(e)}'}), 500
    finally:
        conn.close()

# Helper endpoint to get garden statistics
@app.route('/api/garden/<course_code>/<student_number>/stats', methods=['GET'])
def get_garden_stats(course_code, student_number):
    """
    Get detailed statistics for the student's garden progress
    """
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        
        # Get total activities completed in this course
        cursor.execute("""
            SELECT COUNT(*) as total_activities,
                   AVG(CAST(score AS FLOAT)) as avg_score
            FROM attendance atd
            JOIN activities act ON atd.activity_id = act.activity_id
            WHERE atd.student_number = ? AND act.course_code = ?
        """, (student_number, course_code))
        
        result = cursor.fetchone()
        total_activities = result['total_activities'] or 0
        avg_score = result['avg_score'] or 0
        
        # Get activities by week for trend analysis
        cursor.execute("""
            SELECT DATE(atd.completed_at, 'weekday 0', '-6 days') as week_start,
                   COUNT(*) as activities_count
            FROM attendance atd
            JOIN activities act ON atd.activity_id = act.activity_id
            WHERE atd.student_number = ? AND act.course_code = ?
            AND DATE(atd.completed_at) >= DATE('now', '-8 weeks')
            GROUP BY week_start
            ORDER BY week_start DESC
        """, (student_number, course_code))
        
        weekly_trends = cursor.fetchall()
        
        return jsonify({
            'totalActivitiesCompleted': total_activities,
            'averageScore': round(avg_score, 2),
            'weeklyTrends': [dict(week) for week in weekly_trends],
            'gardenHealth': 'thriving' if avg_score > 80 else 'growing' if avg_score > 60 else 'needs_attention'
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Failed to load garden stats: {str(e)}'}), 500
    finally:
        conn.close()

# Admin endpoint to configure garden settings
@app.route('/api/admin/garden-settings', methods=['GET', 'POST'])
def manage_garden_settings():
    """
    Get or update garden configuration settings
    """
    if request.method == 'GET':
        # Return current settings (these could be stored in database)
        return jsonify({
            'activitiesNeededPerWeek': 3,
            'seedTypes': ['Seed1', 'Seed2'],
            'gardenSize': {'width': 600, 'height': 400},
            'plantPositions': 'random'
        }), 200
    
    elif request.method == 'POST':
        # Update settings (implement as needed)
        data = request.get_json()
        # Here you would save the settings to database
        return jsonify({'message': 'Garden settings updated successfully'}), 200



# This runs when the server starts
if __name__ == '__main__':
    print("Starting Course Engagement System Backend...")
    
    # Initialize database
    print("Setting up database...")
    if init_database():
        print("Database ready!")
    else:
        print("Database setup failed!")
        exit(1)
    
    # Create test users and data
    create_test_user()
    populate_test_data()
    
    print("Server will run at: http://localhost:5000")
    print("Server will restart automatically when you make changes")
    app.run(debug=True, port=5000)