# Course Engagement System - Main Server File
# This file creates the web server that handles all requests

# Import the tools we need
from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import os
import bcrypt
from functools import wraps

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