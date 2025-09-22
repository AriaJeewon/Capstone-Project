#!/usr/bin/env python3
"""
Script to update existing multiple choice questions to include options
This will help fix the issue where existing questions don't have stored options
"""

import sqlite3
import json
import random

def update_existing_questions():
    # Connect to database
    conn = sqlite3.connect('database/ces.db')
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    print("🔄 Updating existing multiple choice questions...")
    
    # Get all multiple choice questions that don't have the new format
    cursor.execute("""
        SELECT quest_id, quest_text, correct_answer
        FROM questions 
        WHERE quest_type = 'multiple_choice' 
        AND correct_answer NOT LIKE '%|%'
    """)
    
    questions = cursor.fetchall()
    print(f"📝 Found {len(questions)} questions to update")
    
    for question in questions:
        quest_id = question['quest_id']
        quest_text = question['quest_text'].lower()
        correct_answer = question['correct_answer']
        
        # Generate appropriate options based on question content
        options = [correct_answer]  # Always include correct answer
        
        if 'python' in quest_text or 'programming' in quest_text:
            python_keywords = ['if', 'else', 'elif', 'while', 'for', 'def', 'class', 'import', 'return', 'break', 'continue', 'pass', 'try', 'except', 'finally', 'with', 'as', 'lambda', 'yield']
            options.extend(python_keywords)
        elif 'loop' in quest_text or 'iteration' in quest_text:
            loop_keywords = ['if', 'else', 'while', 'for', 'break', 'continue', 'pass', 'range', 'enumerate']
            options.extend(loop_keywords)
        elif 'conditional' in quest_text or 'if' in quest_text:
            conditional_keywords = ['if', 'else', 'elif', 'and', 'or', 'not', 'True', 'False', '==', '!=', '<', '>', '<=', '>=']
            options.extend(conditional_keywords)
        elif 'function' in quest_text or 'def' in quest_text:
            function_keywords = ['def', 'return', 'lambda', 'class', 'method', 'function', 'parameter', 'argument']
            options.extend(function_keywords)
        elif 'data' in quest_text or 'type' in quest_text:
            data_types = ['int', 'float', 'str', 'bool', 'list', 'dict', 'tuple', 'set', 'None']
            options.extend(data_types)
        elif 'error' in quest_text or 'exception' in quest_text:
            error_keywords = ['try', 'except', 'finally', 'raise', 'Error', 'Exception', 'ValueError', 'TypeError']
            options.extend(error_keywords)
        else:
            # Generic options based on correct answer
            if correct_answer in ['True', 'False']:
                options.extend(['True', 'False', 'None', '0'])
            elif correct_answer in ['Yes', 'No']:
                options.extend(['Yes', 'No', 'Maybe', 'Sometimes'])
            elif correct_answer.isdigit():
                num = int(correct_answer)
                options.extend([str(num + 1), str(num - 1), str(num * 2), '0'])
            elif len(correct_answer) <= 3:
                options.extend(['A', 'B', 'C', 'D', 'X', 'Y', 'Z'])
            else:
                options.extend(['A', 'B', 'C', 'D', 'Yes', 'No', 'True', 'False', '1', '2', '3', '4'])
        
        # Remove duplicates and the correct answer
        options = list(set(options))
        if correct_answer in options:
            options.remove(correct_answer)
        
        # Take 3 random wrong options
        random.shuffle(options)
        wrong_options = options[:3]
        
        # Combine correct answer with wrong options and shuffle
        all_options = [correct_answer] + wrong_options
        random.shuffle(all_options)
        
        # Create the new format: "answer|options_json"
        options_json = json.dumps(all_options)
        new_correct_answer = f"{correct_answer}|{options_json}"
        
        # Update the question
        cursor.execute("""
            UPDATE questions 
            SET correct_answer = ? 
            WHERE quest_id = ?
        """, (new_correct_answer, quest_id))
        
        print(f"✅ Updated {quest_id}: {question['quest_text'][:50]}...")
    
    # Commit changes
    conn.commit()
    conn.close()
    
    print(f"🎉 Successfully updated {len(questions)} questions!")
    print("📚 Existing multiple choice questions now have proper options stored.")

if __name__ == "__main__":
    update_existing_questions()
