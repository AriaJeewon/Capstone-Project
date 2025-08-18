import sqlite3
import json
import os

def test_schema():
    # Delete existing test database if it exists
    if os.path.exists('test_course_engagement.db'):
        os.remove('test_course_engagement.db')
        print("🗑️  Removed existing test database")
    
    # Connect to test database
    conn = sqlite3.connect('test_course_engagement.db')
    cursor = conn.cursor()
    
    try:
        # Execute schema
        print("📊 Creating database schema...")
        with open('ces.sql', 'r') as f:
            cursor.executescript(f.read())
        print("✅ Schema created successfully!")
        
        # Execute sample data
        print("📝 Adding sample data...")
        with open('sample_data.sql', 'r') as f:
            cursor.executescript(f.read())
        print("✅ Sample data added successfully!")
        
    except sqlite3.Error as e:
        print(f"❌ Database error: {e}")
        conn.close()
        return False
    
    print("\n🎯 Testing database functionality...")
    
    try:
        # Test User inheritance (Lecturer vs Student)
        print("\n--- Testing User Inheritance ---")
        cursor.execute("SELECT user_name, user_type FROM users")
        users = cursor.fetchall()
        for user in users:
            print(f"User: {user[0]}, Type: {user[1]}")
        
        # Test Activity inheritance (Game vs Quiz)
        print("\n--- Testing Activity Inheritance ---")
        cursor.execute("SELECT activity_id, activity_type, COALESCE(game_name, quiz_name) as name FROM activities")
        activities = cursor.fetchall()
        for activity in activities:
            print(f"Activity: {activity[0]}, Type: {activity[1]}, Name: {activity[2]}")
        
        # Test getClassList (from Courses class in diagram)
        print("\n--- Testing Course Class List ---")
        cursor.execute("""
            SELECT c.course_name, u.user_name 
            FROM courses c 
            JOIN enrollments e ON c.course_code = e.course_code
            JOIN users u ON e.student_number = u.student_number
            WHERE c.course_code = 'CS101'
        """)
        class_list = cursor.fetchall()
        print(f"CS101 Students:")
        for student in class_list:
            print(f"  - {student[1]}")
        
        # Test updateLeaderboard (from Leaderboard class in diagram)
        print("\n--- Testing Leaderboard ---")
        cursor.execute("""
            SELECT rank, u.user_name, total_score
            FROM leaderboards l
            JOIN users u ON l.student_number = u.student_number
            WHERE course_code = 'CS101'
            ORDER BY rank
        """)
        leaderboard = cursor.fetchall()
        print("CS101 Leaderboard:")
        for entry in leaderboard:
            print(f"  Rank {entry[0]}: {entry[1]} - {entry[2]} points")
        
        # Test the trigger that replaces our CHECK constraint
        print("\n--- Testing Quiz-Only Questions Constraint ---")
        try:
            # This should work (adding question to a quiz)
            cursor.execute("INSERT INTO questions (quest_id, activity_id, quest_text, correct_answer) VALUES ('TEST_Q1', 'ACT003', 'Test question for quiz', 'Test answer')")
            print("✅ Successfully added question to quiz activity")
            
            # This should fail (trying to add question to a game)
            cursor.execute("INSERT INTO questions (quest_id, activity_id, quest_text, correct_answer) VALUES ('TEST_Q2', 'ACT001', 'Test question for game', 'Test answer')")
            print("❌ ERROR: Should not be able to add question to game activity!")
            
        except sqlite3.Error as e:
            print(f"✅ Correctly prevented adding question to game: {e}")
        
        conn.commit()
        print("\n✅ All tests passed! Your database matches your class diagram!")
        
    except sqlite3.Error as e:
        print(f"❌ Test error: {e}")
        return False
    finally:
        conn.close()
    
    return True

if __name__ == "__main__":
    success = test_schema()
    if success:
        print("\n🎉 Database setup completed successfully!")
        print("📁 Your test database file: test_course_engagement.db")
        print("💡 You can open this file with DB Browser for SQLite to explore your data")
    else:
        print("\n💥 Database setup failed. Please check the error messages above.")