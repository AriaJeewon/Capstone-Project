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
    db_path = os.path.join(os.path.dirname(__file__), '..', 'database', 'course_engagement.db')
    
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
    This function sets up your database tables if they don't exist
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
            with open(schema_path, 'r') as f:
                conn.executescript(f.read())
            print("Database schema loaded")
        
        # Read and execute sample data (only if tables are empty)
        cursor = conn.cursor()
        cursor.execute("SELECT COUNT(*) FROM users")
        user_count = cursor.fetchone()[0]
        
        if user_count == 0 and os.path.exists(sample_data_path):
            with open(sample_data_path, 'r') as f:
                conn.executescript(f.read())
            print("Sample data loaded")
        
        # Always upsert the new students and supporting data so they exist in any DB state
        _upsert_new_students_and_supporting_data(conn)
        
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
            ('user_020','priya_das','priya.das@student.edu','hashed_password_20','STU2024018')
        ]
        cursor.executemany(
            """
            INSERT OR IGNORE INTO users (user_id, user_name, user_email, user_password, user_type, student_number)
            VALUES (?, ?, ?, ?, 'student', ?)
            """,
            students_to_add
        )

        # Ensure CS101 course exists (used by quiz below)
        cursor.execute("SELECT course_code FROM courses WHERE course_code = 'CS101'")
        if cursor.fetchone() is None:
            cursor.execute(
                "INSERT OR IGNORE INTO courses (course_code, course_name, lecturer_id) VALUES ('CS101','Introduction to Python Programming','LEC001')"
            )

        # Upsert quiz ACT005 and 2 questions to enable badge testing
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
        # New student: STU2024010 (hana_park) - complete ACT003 and ACT005 with good scores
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




# Test endpoint to verify database connection
@app.route('/api/test')
def test_database():
    """
    This endpoint tests if your database is working
    When someone visits /api/test, this function runs
    """
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Could not connect to database'}), 500
    
    try:
        cursor = conn.cursor()
        
        # Test query: Get all users and their types
        cursor.execute("SELECT user_name, user_type FROM users LIMIT 5")
        users = cursor.fetchall()
        
        # Convert to list of dictionaries for JSON response
        user_list = []
        for user in users:
            user_list.append({
                'name': user['user_name'],
                'type': user['user_type']
            })
        
        # Test query: Get all courses
        cursor.execute("SELECT course_code, course_name FROM courses")
        courses = cursor.fetchall()
        
        course_list = []
        for course in courses:
            course_list.append({
                'code': course['course_code'],
                'name': course['course_name']
            })
        
        # Return test data as JSON
        return jsonify({
            'message': 'Database connection successful!',
            'users': user_list,
            'courses': course_list,
            'total_users': len(user_list),
            'total_courses': len(course_list)
        })
        
    except sqlite3.Error as e:
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500
    finally:
        conn.close()


# Authentication helper functions
def verify_password(stored_password, provided_password):
    """
    Check if the password the user typed matches the stored password
    For now, we'll do simple comparison (we'll add hashing later)
    """
    # Since your sample data has 'hashed_password_X', let's work with that for now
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
            return jsonify({'error': 'Invalid username or password'}), 401
        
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

# Add these new endpoints to your existing app.py file

# Leaderboard endpoint
@app.route('/api/leaderboard/<course_code>', methods=['GET'])
def get_leaderboard(course_code):
    """
    Get leaderboard for a specific course
    """
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        
        # Get leaderboard data
        cursor.execute("""
            SELECT l.rank, u.user_name as student_name, 
                   u.student_number, l.total_score
            FROM leaderboards l
            JOIN users u ON l.student_number = u.student_number
            WHERE l.course_code = ?
            ORDER BY l.rank
        """, (course_code,))
        
        leaderboard = cursor.fetchall()
        
        # Convert to list of dictionaries
        leaderboard_list = []
        for entry in leaderboard:
            leaderboard_list.append({
                'rank': entry['rank'],
                'student_name': entry['student_name'],
                'student_number': entry['student_number'],
                'total_score': entry['total_score']
            })
        
        return jsonify({
            'leaderboard': leaderboard_list
        }), 200
        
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
- Top Performer: appears in leaderboard rank 1 for course
- Getting Started: completed >= 1 activity
"""
@app.route('/api/badges/<course_code>/<student_number>', methods=['GET'])
def get_badges(course_code, student_number):
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    try:
        cursor = conn.cursor()

        # Count total activities in course
        cursor.execute("""
            SELECT COUNT(*) AS total
            FROM activities
            WHERE course_code = ?
        """, (course_code,))
        total_activities = cursor.fetchone()[0] or 0

        # Fetch student's submissions for activities in this course
        cursor.execute("""
            SELECT a.activity_id, a.activity_type, atd.score, atd.completed_at
            FROM activities a
            JOIN attendance atd ON atd.activity_id = a.activity_id
            WHERE a.course_code = ? AND atd.student_number = ?
        """, (course_code, student_number))
        submissions = cursor.fetchall()

        completed_count = len(submissions)
        now_ts = int(time.time())
        recent_cutoff = now_ts - 14*24*60*60
        recent_submission = False
        high_quiz_scores = 0

        for row in submissions:
            # Parse timestamps safely
            completed_at = row['completed_at']
            try:
                # Assume completed_at is ISO-like; if not present, skip recency
                if completed_at:
                    # sqlite returns string; convert to epoch via time.strptime fallback
                    ts = int(time.mktime(time.strptime(str(completed_at).split('.')[0], "%Y-%m-%d %H:%M:%S")))
                    if ts >= recent_cutoff:
                        recent_submission = True
            except Exception:
                pass

            if row['activity_type'] == 'quiz':
                try:
                    score_val = float(row['score'] or 0)
                except Exception:
                    score_val = 0
                if score_val >= 80:
                    high_quiz_scores += 1

        attendance_ratio = (completed_count / total_activities) if total_activities > 0 else 0

        # Leaderboard rank check
        cursor.execute("""
            SELECT 1 FROM leaderboards
            WHERE course_code = ? AND rank = 1 AND student_number = ?
            LIMIT 1
        """, (course_code, student_number))
        is_top_performer = cursor.fetchone() is not None

        badges = [
            {
                'id': 'attendance_star',
                'name': 'Attendance Star',
                'description': 'Completed at least 75% of course activities',
                'earned': attendance_ratio >= 0.75
            },
            {
                'id': 'quiz_master',
                'name': 'Quiz Master',
                'description': 'Scored 80+ on 2 quizzes in this course',
                'earned': high_quiz_scores >= 2
            },
            {
                'id': 'consistent_participant',
                'name': 'Consistent Participant',
                'description': 'Submitted an activity in the last 14 days',
                'earned': recent_submission
            },
            {
                'id': 'top_performer',
                'name': 'Top Performer',
                'description': 'Ranked #1 on the course leaderboard',
                'earned': is_top_performer
            },
            {
                'id': 'getting_started',
                'name': 'Getting Started',
                'description': 'Completed your first activity in this course',
                'earned': completed_count >= 1
            }
        ]

        return jsonify({'badges': badges, 'stats': {
            'total_activities': total_activities,
            'completed_activities': completed_count,
            'high_quiz_scores': high_quiz_scores
        }}), 200
    except sqlite3.Error as e:
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500
    finally:
        conn.close()

# Add these new endpoints to your existing app.py file

# Activity creation endpoint (UPDATED to support both quiz and wordle)
@app.route('/api/activities', methods=['POST'])
def create_activity():
    """
    Create a new activity (quiz or wordle)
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
            if data['activity_type'] == 'quiz':
                cursor.execute("""
                    INSERT INTO activities (activity_id, course_code, activity_type, 
                                           quiz_name, number_of_questions, quiz_random_password)
                    VALUES (?, ?, ?, ?, ?, ?)
                """, (activity_id, data['course_code'], 'quiz', 
                      data.get('name', 'Untitled Quiz'), 
                      data.get('number_of_questions', 0),
                      password))
                
                # Insert questions if provided
                if 'questions' in data and data['questions']:
                    for i, question in enumerate(data['questions']):
                        quest_id = f"Q{activity_id}{i}"
                        cursor.execute("""
                            INSERT INTO questions (quest_id, activity_id, quest_text, 
                                                  quest_type, correct_answer)
                            VALUES (?, ?, ?, ?, ?)
                        """, (quest_id, activity_id, question.get('text', ''),
                              question.get('type', 'multiple_choice'), question.get('answer', '')))
                
            elif data['activity_type'] == 'wordle':
                # Validate Wordle word
                word = data.get('word', '').strip().lower()
                if not word or len(word) < 3 or len(word) > 15:
                    return jsonify({'error': 'Wordle word must be 3-15 letters long'}), 400
                
                cursor.execute("""
                    INSERT INTO activities (activity_id, course_code, activity_type, 
                                           game_name, random_password)
                    VALUES (?, ?, ?, ?, ?)
                """, (activity_id, data['course_code'], 'game', 
                      data.get('name', f'Wordle: {word.upper()}'),
                      password))
                
                # Store the Wordle word in a separate table or as JSON in description field
                # For now, we'll use a simple approach and store it in the game_name field
                cursor.execute("""
                    UPDATE activities SET game_name = ?, quiz_name = ? 
                    WHERE activity_id = ?
                """, (f"Wordle Game", word, activity_id))
            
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
            
            # For Wordle games, get the word from quiz_name field (our storage hack)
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
    Submit completed activity (quiz or wordle)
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
                        if i < len(answers) and answers[i] == question['correct_answer']:
                            correct_count += 1
                    
                    score = (correct_count / len(questions)) * 100
                
                response_data = {
                    'score': score,
                    'correct_answers': len(questions) if questions else 0,
                    'total_questions': len(questions) if questions else 0
                }
                
                # Store quiz responses as JSON
                student_response = json.dumps(answers)
            
            elif activity['activity_type'] == 'game':  # Wordle
                # Handle wordle submission
                attempts = data.get('wordle_attempts', [])
                
                # Get the target word
                target_word = activity['quiz_name']  # Using our storage hack
                
                # Check if they got it right
                success = any(attempt.lower() == target_word.lower() for attempt in attempts)
                
                score = 100 if success else 0
                
                response_data = {
                    'wordle_success': success,
                    'attempts_used': len(attempts),
                    'correct_word': target_word,
                    'max_attempts': len(target_word)
                }
                
                # Store wordle attempts as JSON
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
            activity_dict['questions'] = [dict(q) for q in questions]
        
        # For Wordle games, get the word
        elif activity['activity_type'] == 'game':
            activity_dict['word'] = activity['quiz_name']  # Using our storage hack
        
        return jsonify(activity_dict), 200
        
    except sqlite3.Error as e:
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500
    finally:
        conn.close()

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
    
    print("Server will run at: http://localhost:5000")
    print("Server will restart automatically when you make changes")
    app.run(debug=True, port=5000)