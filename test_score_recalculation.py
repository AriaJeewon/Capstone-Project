#!/usr/bin/env python3
"""
Test script to verify that student scores are recalculated when activity answers change
"""

import sqlite3
import json
import requests

def test_score_recalculation():
    # Connect to database
    conn = sqlite3.connect('database/ces.db')
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    print("🧪 Testing Score Recalculation System")
    print("=" * 50)
    
    # Find a quiz activity with existing submissions
    cursor.execute("""
        SELECT a.activity_id, a.quiz_name, COUNT(atd.id) as submission_count
        FROM activities a
        LEFT JOIN attendance atd ON a.activity_id = atd.activity_id
        WHERE a.activity_type = 'quiz' AND atd.student_response IS NOT NULL
        GROUP BY a.activity_id
        HAVING submission_count > 0
        LIMIT 1
    """)
    
    activity = cursor.fetchone()
    if not activity:
        print("❌ No quiz activities with submissions found")
        return
    
    activity_id = activity['activity_id']
    print(f"📝 Testing with activity: {activity['quiz_name']} ({activity_id})")
    print(f"📊 Found {activity['submission_count']} submissions")
    
    # Get current scores
    cursor.execute("""
        SELECT student_number, score, student_response
        FROM attendance 
        WHERE activity_id = ? AND student_response IS NOT NULL
    """, (activity_id,))
    
    submissions = cursor.fetchall()
    print(f"\n📈 Current scores:")
    for sub in submissions:
        print(f"   Student {sub['student_number']}: {sub['score']}%")
    
    # Get current questions
    cursor.execute("""
        SELECT quest_text, correct_answer
        FROM questions 
        WHERE activity_id = ?
        ORDER BY quest_id
    """, (activity_id,))
    
    questions = cursor.fetchall()
    print(f"\n❓ Current questions:")
    for i, q in enumerate(questions):
        print(f"   Q{i+1}: {q['quest_text']} -> {q['correct_answer']}")
    
    # Test the recalculation endpoint
    print(f"\n🔄 Testing recalculation endpoint...")
    try:
        response = requests.post(f'http://localhost:5000/api/activities/{activity_id}/recalculate-scores')
        if response.status_code == 200:
            print("✅ Recalculation endpoint works!")
            print(f"   Response: {response.json()}")
        else:
            print(f"❌ Recalculation failed: {response.status_code}")
            print(f"   Error: {response.text}")
    except requests.exceptions.ConnectionError:
        print("❌ Could not connect to backend server. Make sure it's running on localhost:5000")
        return
    
    # Check scores after recalculation
    cursor.execute("""
        SELECT student_number, score, student_response
        FROM attendance 
        WHERE activity_id = ? AND student_response IS NOT NULL
    """, (activity_id,))
    
    new_submissions = cursor.fetchall()
    print(f"\n📈 Scores after recalculation:")
    for sub in new_submissions:
        print(f"   Student {sub['student_number']}: {sub['score']}%")
    
    # Verify scores are the same (since we didn't change answers)
    scores_changed = False
    for i, (old, new) in enumerate(zip(submissions, new_submissions)):
        if old['score'] != new['score']:
            print(f"⚠️  Score changed for student {old['student_number']}: {old['score']}% -> {new['score']}%")
            scores_changed = True
    
    if not scores_changed:
        print("✅ All scores remained the same (expected since answers weren't changed)")
    
    print(f"\n🎯 Test completed!")
    
    conn.close()

if __name__ == "__main__":
    test_score_recalculation()
