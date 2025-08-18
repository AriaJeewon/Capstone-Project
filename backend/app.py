# Course Engagement System - Main Server File
# This file creates the web server that handles all requests

# Import the tools we need
from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import os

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

'''
# Test endpoint for User inheritance (Lecturer vs Student)
@app.route('/api/test/lecturers')
def test_lecturers():
    """Test the Lecturer class from your diagram"""
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT lecturer_id, user_name, user_email 
            FROM users 
            WHERE user_type = 'lecturer'
        """)
        lecturers = cursor.fetchall()
        
        lecturer_list = []
        for lecturer in lecturers:
            lecturer_list.append({
                'id': lecturer['lecturer_id'],
                'name': lecturer['user_name'],
                'email': lecturer['user_email']
            })
        
        return jsonify({
            'message': 'Lecturer inheritance test successful!',
            'lecturers': lecturer_list
        })
        
    except sqlite3.Error as e:
        return jsonify({'error': str(e)}), 500
    finally:
        conn.close()

# Test endpoint for Activity inheritance (Game vs Quiz)
@app.route('/api/test/activities')
def test_activities():
    """Test the Activity, Game, and Quiz classes from your diagram"""
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT activity_id, activity_type, 
                   COALESCE(game_name, quiz_name) as name,
                   COALESCE(random_password, quiz_random_password) as password
            FROM activities
        """)
        activities = cursor.fetchall()
        
        activity_list = []
        for activity in activities:
            activity_list.append({
                'id': activity['activity_id'],
                'type': activity['activity_type'],
                'name': activity['name'],
                'password': activity['password']
            })
        
        return jsonify({
            'message': 'Activity inheritance test successful!',
            'activities': activity_list
        })
        
    except sqlite3.Error as e:
        return jsonify({'error': str(e)}), 500
    finally:
        conn.close()

# Test endpoint for Course enrollments (many-to-many relationship)
@app.route('/api/test/enrollments')
def test_enrollments():
    """Test the enrollment relationship from your diagram"""
    conn = get_db_connection()
    if conn is None:
        return jsonify({'error': 'Database connection failed'}), 500
    
    try:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT c.course_name, u.user_name, e.year_of_degree
            FROM enrollments e
            JOIN courses c ON e.course_code = c.course_code
            JOIN users u ON e.student_number = u.student_number
            ORDER BY c.course_name, u.user_name
        """)
        enrollments = cursor.fetchall()
        
        enrollment_list = []
        for enrollment in enrollments:
            enrollment_list.append({
                'course': enrollment['course_name'],
                'student': enrollment['user_name'],
                'year': enrollment['year_of_degree']
            })
        
        return jsonify({
            'message': 'Enrollment relationship test successful!',
            'enrollments': enrollment_list
        })
        
    except sqlite3.Error as e:
        return jsonify({'error': str(e)}), 500
    finally:
        conn.close()
'''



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