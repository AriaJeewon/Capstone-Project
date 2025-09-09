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
        
        conn.commit()
        return True
        
    except sqlite3.Error as e:
        print(f"Database initialization error: {e}")
        return False
    finally:
        conn.close()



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

# Badges endpoint
@app.route('/api/badges/<course_code>/<student_number>', methods=['GET'])
def get_badges(course_code, student_number):
    """
    Get badges for a specific student in a course
    """
    # For now, return mock data
    # In a real implementation, you would query the database
    
    badges = [
        {'id': 1, 'name': 'Quiz Master', 'description': 'Completed 5 quizzes with perfect score', 'earned': True},
        {'id': 2, 'name': 'Attendance King', 'description': 'Perfect attendance for 4 weeks', 'earned': True},
        {'id': 3, 'name': 'Speed Demon', 'description': 'Completed activity in record time', 'earned': False},
        {'id': 4, 'name': 'Top Performer', 'description': 'Ranked #1 in the leaderboard', 'earned': True}
    ]
    
    return jsonify({'badges': badges}), 200

# Add these new endpoints to your existing app.py file

# Activity creation endpoint (UPDATED to support quiz and scrambled word game)
@app.route('/api/activities', methods=['POST'])
def create_activity():
    """
    Create a new activity (quiz or scrambled word game)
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
                
            elif data['activity_type'] == 'scrambled_word':
                # Validate scrambled word
                word = data.get('word', '').strip().lower()
                if not word or len(word) < 3 or len(word) > 15:
                    return jsonify({'error': 'Scrambled word must be 3-15 letters long'}), 400
                
                cursor.execute("""
                    INSERT INTO activities (activity_id, course_code, activity_type, 
                                           game_name, random_password)
                    VALUES (?, ?, ?, ?, ?)
                """, (activity_id, data['course_code'], 'game', 
                      data.get('name', f'Scrambled Word: {word.upper()}'),
                      password))
                
                # Store the original word in quiz_name field for easy retrieval
                cursor.execute("""
                    UPDATE activities SET game_name = ?, quiz_name = ? 
                    WHERE activity_id = ?
                """, (f"Scrambled Word Game", word, activity_id))
            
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
                SELECT id, completed_at, score FROM attendance WHERE student_number = ? AND activity_id = ?
            """, (data['student_number'], activity_id))
            
            existing_submission = cursor.fetchone()
            if existing_submission:
                return jsonify({
                    'error': 'Activity already submitted',
                    'completed_at': existing_submission['completed_at'],
                    'score': existing_submission['score']
                }), 400
            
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
            
            elif activity['activity_type'] == 'game':  # Scrambled Word Game
                # Handle scrambled word submission
                attempts = data.get('scrambled_word_attempts', [])
                
                # Get the target word
                target_word = activity['quiz_name']  # Using our storage hack
                
                # Check if they got it right (within 5 attempts)
                success = any(attempt.lower() == target_word.lower() for attempt in attempts[:5])
                
                score = 100 if success else 0
                
                response_data = {
                    'scrambled_word_success': success,
                    'attempts_used': len(attempts[:5]),
                    'correct_word': target_word,
                    'max_attempts': 5
                }
                
                # Store scrambled word attempts as JSON
                student_response = json.dumps({
                    'attempts': attempts[:5],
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
        
        # For Scrambled Word games, get the word
        elif activity['activity_type'] == 'game':
            activity_dict['word'] = activity['quiz_name']  # Using our storage hack
        
        return jsonify(activity_dict), 200
        
    except sqlite3.Error as e:
        return jsonify({'error': f'Database query failed: {str(e)}'}), 500
    finally:
        conn.close()

# Enhanced Reports endpoints with date range and attendance filtering
@app.route('/api/reports/attendance', methods=['GET'])
def get_attendance_report():
    """
    Get attendance report with date range and attendance status filtering
    """
    try:
        course_code = request.args.get('course_code')
        activity_id = request.args.get('activity_id')
        start_date = request.args.get('start_date')
        end_date = request.args.get('end_date')
        attendance_status = request.args.get('attendance_status', 'all')  # 'present', 'absent', 'all'
        
        if not course_code:
            return jsonify({'error': 'Course code is required'}), 400
        
        conn = get_db_connection()
        if conn is None:
            return jsonify({'error': 'Database connection failed'}), 500
        
        try:
            cursor = conn.cursor()
            
            # Get all enrolled students for the course
            cursor.execute("""
                SELECT u.student_number, u.user_name as name, u.user_email as email
                FROM users u
                JOIN enrollments e ON u.student_number = e.student_number
                WHERE e.course_code = ?
                ORDER BY u.user_name
            """, (course_code,))
            
            enrolled_students = cursor.fetchall()
            total_enrolled = len(enrolled_students)
            
            # Only allow single activity reports
            if not activity_id:
                return jsonify({'error': 'Activity ID is required for attendance reports'}), 400
            
            # Single activity report
            cursor.execute("""
                SELECT a.student_number, a.completed_at, a.score
                FROM attendance a
                WHERE a.activity_id = ?
            """, (activity_id,))
            completions = cursor.fetchall()
            
            # Create attendance list
            attendance_list = []
            completion_dict = {row['student_number']: row for row in completions}
            
            for student in enrolled_students:
                completed = student['student_number'] in completion_dict
                student_data = {
                    'student_number': student['student_number'],
                    'name': student['name'],
                    'email': student['email'],
                    'attended': completed,
                    'completed_at': completion_dict[student['student_number']]['completed_at'] if completed else None,
                    'score': completion_dict[student['student_number']]['score'] if completed else None
                }
                
                # Apply attendance status filter
                if attendance_status == 'all':
                    attendance_list.append(student_data)
                elif attendance_status == 'present' and completed:
                    attendance_list.append(student_data)
                elif attendance_status == 'absent' and not completed:
                    attendance_list.append(student_data)
            
            present_count = sum(1 for row in attendance_list if row['attended'])
            absent_count = len(attendance_list) - present_count
            
            return jsonify({
                'course_code': course_code,
                'activity_id': activity_id,
                'attendance_status': attendance_status,
                'attendance': attendance_list,
                'total_students': total_enrolled,
                'present_count': present_count,
                'absent_count': absent_count,
                'filtered_count': len(attendance_list)
            }), 200
            
        except sqlite3.Error as e:
            return jsonify({'error': f'Database query failed: {str(e)}'}), 500
        finally:
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

@app.route('/api/reports/poor-attendance', methods=['GET'])
def get_poor_attendance():
    """
    Get students with poor attendance records
    """
    try:
        course_code = request.args.get('course_code')
        threshold = float(request.args.get('threshold', 65.0))  # Default 65% attendance threshold
        
        if not course_code:
            return jsonify({'error': 'Course code is required'}), 400
        
        conn = get_db_connection()
        if conn is None:
            return jsonify({'error': 'Database connection failed'}), 500
        
        try:
            cursor = conn.cursor()
            
            # Get all enrolled students
            cursor.execute("""
                SELECT u.student_number, u.user_name as name, u.user_email as email
                FROM users u
                JOIN enrollments e ON u.student_number = e.student_number
                WHERE e.course_code = ?
                ORDER BY u.user_name
            """, (course_code,))
            
            enrolled_students = cursor.fetchall()
            
            # Get total activities for the course
            cursor.execute("""
                SELECT COUNT(*) as total_activities
                FROM activities
                WHERE course_code = ?
            """, (course_code,))
            
            total_activities = cursor.fetchone()['total_activities']
            
            # Get student completion counts
            cursor.execute("""
                SELECT a.student_number, COUNT(*) as completed_activities
                FROM attendance a
                JOIN activities act ON a.activity_id = act.activity_id
                WHERE act.course_code = ?
                GROUP BY a.student_number
            """, (course_code,))
            
            completions = {row['student_number']: row['completed_activities'] for row in cursor.fetchall()}
            
            # Calculate attendance rates
            poor_attendance_students = []
            for student in enrolled_students:
                completed = completions.get(student['student_number'], 0)
                attendance_rate = (completed / total_activities * 100) if total_activities > 0 else 0
                
                if attendance_rate < threshold:
                    poor_attendance_students.append({
                        'student_number': student['student_number'],
                        'name': student['name'],
                        'email': student['email'],
                        'completed_activities': completed,
                        'total_activities': total_activities,
                        'attendance_rate': round(attendance_rate, 1)
                    })
            
            # Sort by attendance rate (lowest first)
            poor_attendance_students.sort(key=lambda x: x['attendance_rate'])
            
            return jsonify({
                'course_code': course_code,
                'threshold': threshold,
                'total_activities': total_activities,
                'poor_attendance_students': poor_attendance_students,
                'count': len(poor_attendance_students)
            }), 200
            
        except sqlite3.Error as e:
            return jsonify({'error': f'Database query failed: {str(e)}'}), 500
        finally:
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

@app.route('/api/reports/send-email-reminder', methods=['POST'])
def send_email_reminder():
    """
    Send email reminder to students with poor attendance
    """
    try:
        data = request.get_json()
        student_emails = data.get('emails', [])
        message = data.get('message', 'Please attend more lectures to improve your attendance record.')
        
        # In a real implementation, you would integrate with an email service
        # For now, we'll just log the emails that would be sent
        print(f"Email reminder would be sent to: {student_emails}")
        print(f"Message: {message}")
        
        return jsonify({
            'message': 'Email reminders sent successfully',
            'recipients': len(student_emails),
            'emails_sent': student_emails
        }), 200
        
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

@app.route('/api/activities/<activity_id>/answers', methods=['GET'])
def get_quiz_answers(activity_id):
    """
    Get correct answers for a quiz after student completion
    """
    try:
        student_number = request.args.get('student_number')
        
        if not student_number:
            return jsonify({'error': 'Student number is required'}), 400
        
        conn = get_db_connection()
        if conn is None:
            return jsonify({'error': 'Database connection failed'}), 500
        
        try:
            cursor = conn.cursor()
            
            # Check if student has completed this activity
            cursor.execute("""
                SELECT id FROM attendance 
                WHERE student_number = ? AND activity_id = ?
            """, (student_number, activity_id))
            
            if not cursor.fetchone():
                return jsonify({'error': 'Activity not completed by student'}), 403
            
            # Get activity details
            cursor.execute("""
                SELECT * FROM activities WHERE activity_id = ?
            """, (activity_id,))
            
            activity = cursor.fetchone()
            if not activity:
                return jsonify({'error': 'Activity not found'}), 404
            
            if activity['activity_type'] != 'quiz':
                return jsonify({'error': 'This endpoint is only for quiz activities'}), 400
            
            # Get quiz questions and answers
            cursor.execute("""
                SELECT quest_text, quest_type, correct_answer
                FROM questions
                WHERE activity_id = ?
                ORDER BY quest_id
            """, (activity_id,))
            
            questions = cursor.fetchall()
            
            # Get student's answers
            cursor.execute("""
                SELECT student_response FROM attendance
                WHERE student_number = ? AND activity_id = ?
            """, (student_number, activity_id))
            
            student_response = cursor.fetchone()
            student_answers = json.loads(student_response['student_response']) if student_response else []
            
            # Format response
            quiz_answers = []
            for i, question in enumerate(questions):
                quiz_answers.append({
                    'question_number': i + 1,
                    'question_text': question['quest_text'],
                    'question_type': question['quest_type'],
                    'correct_answer': question['correct_answer'],
                    'student_answer': student_answers[i] if i < len(student_answers) else 'No answer provided',
                    'is_correct': student_answers[i] == question['correct_answer'] if i < len(student_answers) else False
                })
            
            return jsonify({
                'activity_id': activity_id,
                'quiz_name': activity['quiz_name'],
                'student_number': student_number,
                'questions': quiz_answers,
                'total_questions': len(questions),
                'correct_answers': sum(1 for q in quiz_answers if q['is_correct']),
                'score_percentage': round((sum(1 for q in quiz_answers if q['is_correct']) / len(questions)) * 100, 1) if questions else 0
            }), 200
            
        except sqlite3.Error as e:
            return jsonify({'error': f'Database query failed: {str(e)}'}), 500
        finally:
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

@app.route('/api/activities/<activity_id>/completion-status/<student_number>', methods=['GET'])
def check_activity_completion_status(activity_id, student_number):
    """
    Check if a student has already completed a specific activity
    """
    try:
        conn = get_db_connection()
        if conn is None:
            return jsonify({'error': 'Database connection failed'}), 500
        
        try:
            cursor = conn.cursor()
            
            # Check if student has completed this activity
            cursor.execute("""
                SELECT completed_at, score, student_response
                FROM attendance 
                WHERE activity_id = ? AND student_number = ?
            """, (activity_id, student_number))
            
            result = cursor.fetchone()
            
            if result:
                return jsonify({
                    'completed': True,
                    'completed_at': result['completed_at'],
                    'score': result['score'],
                    'student_response': result['student_response']
                }), 200
            else:
                return jsonify({
                    'completed': False
                }), 200
                
        except sqlite3.Error as e:
            return jsonify({'error': f'Database query failed: {str(e)}'}), 500
        finally:
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

@app.route('/api/students/<student_number>/completed-activities', methods=['GET'])
def get_student_completed_activities(student_number):
    """
    Get all completed activities for a specific student
    """
    try:
        conn = get_db_connection()
        if conn is None:
            return jsonify({'error': 'Database connection failed'}), 500
        
        try:
            cursor = conn.cursor()
            
            # Get completed activities for the student
            cursor.execute("""
                SELECT a.activity_id, a.activity_type, a.quiz_name, a.game_name,
                       a.date_of_activity, att.completed_at, att.score, att.student_response,
                       a.course_code
                FROM activities a
                JOIN attendance att ON a.activity_id = att.activity_id
                WHERE att.student_number = ?
                ORDER BY att.completed_at DESC
            """, (student_number,))
            
            activities = cursor.fetchall()
            
            # Convert to list of dictionaries
            completed_activities = []
            for activity in activities:
                completed_activities.append({
                    'activity_id': activity['activity_id'],
                    'activity_type': activity['activity_type'],
                    'activity_name': activity['quiz_name'] or activity['game_name'],
                    'date_of_activity': activity['date_of_activity'],
                    'completed_at': activity['completed_at'],
                    'score': activity['score'],
                    'student_response': activity['student_response'],
                    'course_code': activity['course_code']
                })
            
            return jsonify({
                'student_number': student_number,
                'completed_activities': completed_activities,
                'total_completed': len(completed_activities)
            }), 200
            
        except sqlite3.Error as e:
            return jsonify({'error': f'Database query failed: {str(e)}'}), 500
        finally:
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

@app.route('/api/students/<student_number>/completed-activities/<course_code>', methods=['GET'])
def get_student_completed_activities_by_course(student_number, course_code):
    """
    Get completed activities for a specific student in a specific course
    """
    try:
        conn = get_db_connection()
        if conn is None:
            return jsonify({'error': 'Database connection failed'}), 500
        
        try:
            cursor = conn.cursor()
            
            # Get completed activities for the student in the specific course
            cursor.execute("""
                SELECT a.activity_id, a.activity_type, a.quiz_name, a.game_name,
                       a.date_of_activity, att.completed_at, att.score, att.student_response,
                       a.course_code
                FROM activities a
                JOIN attendance att ON a.activity_id = att.activity_id
                WHERE att.student_number = ? AND a.course_code = ?
                ORDER BY att.completed_at DESC
            """, (student_number, course_code))
            
            activities = cursor.fetchall()
            
            # Convert to list of dictionaries
            completed_activities = []
            for activity in activities:
                completed_activities.append({
                    'activity_id': activity['activity_id'],
                    'activity_type': activity['activity_type'],
                    'activity_name': activity['quiz_name'] or activity['game_name'],
                    'date_of_activity': activity['date_of_activity'],
                    'completed_at': activity['completed_at'],
                    'score': activity['score'],
                    'student_response': activity['student_response'],
                    'course_code': activity['course_code']
                })
            
            return jsonify({
                'student_number': student_number,
                'course_code': course_code,
                'completed_activities': completed_activities,
                'total_completed': len(completed_activities)
            }), 200
            
        except sqlite3.Error as e:
            return jsonify({'error': f'Database query failed: {str(e)}'}), 500
        finally:
            conn.close()
            
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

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