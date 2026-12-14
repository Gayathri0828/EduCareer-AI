
from flask import (
    Flask, render_template, request,
    jsonify
)

import sqlite3
import os
import json

from werkzeug.utils import secure_filename

from modules.performance import (
    predict_performance,
    analyze_performance
)

from modules.career import recommend_careers
from modules.learning_path import generate_learning_path
from modules.resume_analyzer import analyze_resume, extract_resume_text
from modules.admission import get_admission_response
from modules.interview import generate_questions


# =========================================
# APPLICATION CONFIGURATION
# =========================================

app = Flask(__name__)

app.secret_key = "educareer-ai-hackathon-key"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DATABASE = os.path.join(BASE_DIR, "database.db")

UPLOAD_FOLDER = os.path.join(
    BASE_DIR, "static", "uploads"
)

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024

os.makedirs(UPLOAD_FOLDER, exist_ok=True)


# =========================================
# DATABASE CONNECTION
# =========================================

def get_db():

    conn = sqlite3.connect(DATABASE)

    conn.row_factory = sqlite3.Row

    conn.execute("PRAGMA foreign_keys = ON")

    return conn


# =========================================
# DATABASE INITIALIZATION
# =========================================

def initialize_database():

    with get_db() as conn:

        conn.execute("""
        CREATE TABLE IF NOT EXISTS students (

            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT,
            department TEXT,
            year TEXT,
            marks REAL DEFAULT 0,
            attendance REAL DEFAULT 0,
            skills TEXT,
            interests TEXT

        )
        """)

        conn.execute("""
        CREATE TABLE IF NOT EXISTS performance_records (

            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id INTEGER,
            student_name TEXT NOT NULL,
            marks REAL NOT NULL,
            attendance REAL NOT NULL,
            score REAL NOT NULL,
            level TEXT,
            support_status TEXT,
            subjects TEXT,
            created_at TEXT DEFAULT
                (datetime('now', 'localtime')),

            FOREIGN KEY(student_id)
                REFERENCES students(id)
                ON DELETE SET NULL

        )
        """)

        count = conn.execute(
            "SELECT COUNT(*) FROM students"
        ).fetchone()[0]

        if count == 0:

            sample_students = [

                (
                    "Aarav Sharma",
                    "aarav@gmail.com",
                    "Computer Science",
                    "3rd Year",
                    86,
                    92,
                    "Python, SQL",
                    "Artificial Intelligence"
                ),

                (
                    "Priya Reddy",
                    "priya@gmail.com",
                    "Information Technology",
                    "2nd Year",
                    78,
                    88,
                    "Java, HTML, CSS",
                    "Web Development"
                ),

                (
                    "Rahul Kumar",
                    "rahul@gmail.com",
                    "Electronics",
                    "3rd Year",
                    65,
                    72,
                    "Python, C",
                    "Machine Learning"
                )

            ]

            conn.executemany("""
            INSERT INTO students
            (
                name, email, department, year,
                marks, attendance, skills, interests
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, sample_students)


# =========================================
# STUDENT VALIDATION
# =========================================

def validate_student_payload(data):

    name = data.get("name", "")

    if not isinstance(name, str) or not name.strip():

        raise ValueError("Student name is required.")

    try:

        marks = float(data.get("marks") or 0)
        attendance = float(data.get("attendance") or 0)

    except (ValueError, TypeError):

        raise ValueError(
            "Enter valid marks and attendance."
        )

    if not 0 <= marks <= 100:

        raise ValueError(
            "Marks must be between 0 and 100."
        )

    if not 0 <= attendance <= 100:

        raise ValueError(
            "Attendance must be between 0 and 100."
        )

    email = str(data.get("email", "")).strip()

    return {
        "name": name.strip(),
        "email": email,
        "department": str(data.get("department", "")).strip(),
        "year": str(data.get("year", "")).strip(),
        "marks": marks,
        "attendance": attendance,
        "skills": str(data.get("skills", "")).strip(),
        "interests": str(data.get("interests", "")).strip()
    }


def email_already_exists(email, exclude_id=None):

    if not email:
        return False

    with get_db() as conn:

        if exclude_id:

            result = conn.execute("""
            SELECT id FROM students
            WHERE LOWER(email) = LOWER(?)
            AND id != ?
            """, (email, exclude_id)).fetchone()

        else:

            result = conn.execute("""
            SELECT id FROM students
            WHERE LOWER(email) = LOWER(?)
            """, (email,)).fetchone()

    return result is not None


# =========================================
# MAIN PAGES
# =========================================

@app.route("/")
def index():

    return render_template("index.html")


@app.route("/dashboard")
def dashboard():

    with get_db() as conn:

        students = conn.execute(
            "SELECT * FROM students ORDER BY id DESC"
        ).fetchall()

    total = len(students)

    average = round(
        sum(s["marks"] or 0 for s in students) / total,
        2
    ) if total else 0

    at_risk = sum(
        1 for s in students
        if (s["marks"] or 0) < 50
        or (s["attendance"] or 0) < 75
    )

    return render_template(
        "dashboard.html",
        students=students,
        total=total,
        average=average,
        at_risk=at_risk
    )


@app.route("/admission")
def admission_page():

    return render_template("admission.html")


@app.route("/students")
def students_page():

    with get_db() as conn:

        students = conn.execute(
            "SELECT * FROM students ORDER BY id DESC"
        ).fetchall()

    return render_template(
        "students.html",
        students=students
    )


@app.route("/performance")
def performance_page():

    return render_template("performance.html")


@app.route("/resume")
def resume_page():

    return render_template("resume.html")


@app.route("/career")
def career_page():

    return render_template("career.html")


@app.route("/learning")
def learning_page():

    return render_template("learning.html")


@app.route("/interview")
def interview_page():

    return render_template("interview.html")


# =========================================
# STUDENT MANAGEMENT API
# =========================================

@app.route("/api/students", methods=["GET"])
def get_students():

    with get_db() as conn:

        students = conn.execute("""
        SELECT *
        FROM students
        ORDER BY id DESC
        """).fetchall()

    return jsonify({
        "success": True,
        "students": [dict(student) for student in students]
    })


@app.route("/api/students", methods=["POST"])
def add_student():

    data = request.get_json(silent=True) or {}

    try:

        student = validate_student_payload(data)

        if email_already_exists(student["email"]):

            return jsonify({
                "success": False,
                "error": "This email is already registered."
            }), 409

        with get_db() as conn:

            conn.execute("""
            INSERT INTO students
            (
                name, email, department, year,
                marks, attendance, skills, interests
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                student["name"],
                student["email"],
                student["department"],
                student["year"],
                student["marks"],
                student["attendance"],
                student["skills"],
                student["interests"]
            ))

        return jsonify({
            "success": True,
            "message": "Student added successfully."
        })

    except ValueError as error:

        return jsonify({
            "success": False,
            "error": str(error)
        }), 400


@app.route("/api/students/<int:student_id>", methods=["PUT"])
def update_student(student_id):

    data = request.get_json(silent=True) or {}

    try:

        student = validate_student_payload(data)

        if email_already_exists(
            student["email"],
            exclude_id=student_id
        ):

            return jsonify({
                "success": False,
                "error": "This email is already used by another student."
            }), 409

        with get_db() as conn:

            existing = conn.execute(
                "SELECT id FROM students WHERE id = ?",
                (student_id,)
            ).fetchone()

            if not existing:

                return jsonify({
                    "success": False,
                    "error": "Student not found."
                }), 404

            conn.execute("""
            UPDATE students
            SET
                name = ?,
                email = ?,
                department = ?,
                year = ?,
                marks = ?,
                attendance = ?,
                skills = ?,
                interests = ?
            WHERE id = ?
            """, (
                student["name"],
                student["email"],
                student["department"],
                student["year"],
                student["marks"],
                student["attendance"],
                student["skills"],
                student["interests"],
                student_id
            ))

        return jsonify({
            "success": True,
            "message": "Student updated successfully."
        })

    except ValueError as error:

        return jsonify({
            "success": False,
            "error": str(error)
        }), 400


@app.route("/api/students/<int:student_id>", methods=["DELETE"])
def delete_student(student_id):

    with get_db() as conn:

        existing = conn.execute(
            "SELECT id FROM students WHERE id = ?",
            (student_id,)
        ).fetchone()

        if not existing:

            return jsonify({
                "success": False,
                "error": "Student not found."
            }), 404

        conn.execute(
            "DELETE FROM students WHERE id = ?",
            (student_id,)
        )

    return jsonify({
        "success": True,
        "message": "Student deleted successfully."
    })


# =========================================
# PERFORMANCE HISTORY HELPERS
# =========================================

def get_previous_performance(student_id, student_name):

    with get_db() as conn:

        if student_id:

            previous = conn.execute("""
            SELECT score, created_at
            FROM performance_records
            WHERE student_id = ?
            ORDER BY id DESC
            LIMIT 1
            """, (student_id,)).fetchone()

        elif student_name:

            previous = conn.execute("""
            SELECT score, created_at
            FROM performance_records
            WHERE LOWER(student_name) = LOWER(?)
            AND student_id IS NULL
            ORDER BY id DESC
            LIMIT 1
            """, (student_name,)).fetchone()

        else:

            previous = None

    return dict(previous) if previous else None


def get_student_history(student_id=None, student_name=None):

    with get_db() as conn:

        if student_id:

            records = conn.execute("""
            SELECT *
            FROM performance_records
            WHERE student_id = ?
            ORDER BY id DESC
            LIMIT 10
            """, (student_id,)).fetchall()

        elif student_name:

            records = conn.execute("""
            SELECT *
            FROM performance_records
            WHERE LOWER(student_name) = LOWER(?)
            AND student_id IS NULL
            ORDER BY id DESC
            LIMIT 10
            """, (student_name,)).fetchall()

        else:

            records = []

    history = []

    for record in records:

        item = dict(record)

        try:

            item["subjects"] = json.loads(
                item["subjects"] or "[]"
            )

        except (ValueError, TypeError):

            item["subjects"] = []

        history.append(item)

    return history


# =========================================
# PERFORMANCE ANALYSIS API
# =========================================

@app.route("/api/performance", methods=["POST"])
def performance_api():

    data = request.get_json(silent=True) or {}

    try:

        marks = float(data.get("marks"))
        attendance = float(data.get("attendance"))

        if not 0 <= marks <= 100:

            return jsonify({
                "error": "Marks must be between 0 and 100."
            }), 400

        if not 0 <= attendance <= 100:

            return jsonify({
                "error": "Attendance must be between 0 and 100."
            }), 400

        student_id = data.get("student_id")

        student_name = str(
            data.get("student_name", "")
        ).strip()

        if student_id not in (None, ""):

            try:
                student_id = int(student_id)

            except (ValueError, TypeError):

                return jsonify({
                    "error": "Invalid student selection."
                }), 400

            with get_db() as conn:

                student = conn.execute("""
                SELECT id, name
                FROM students
                WHERE id = ?
                """, (student_id,)).fetchone()

            if not student:

                return jsonify({
                    "error": "Selected student was not found."
                }), 404

            student_name = student["name"]

        else:

            student_id = None

        subjects = data.get("subjects", [])

        if not isinstance(subjects, list):

            return jsonify({
                "error": "Subjects must be provided as a list."
            }), 400

        result = analyze_performance(
            marks,
            attendance,
            subjects
        )

        previous = get_previous_performance(
            student_id,
            student_name
        )

        previous_score = (
            previous["score"] if previous else None
        )

        if previous_score is None:

            score_change = None
            trend = "First Assessment"

        else:

            score_change = round(
                result["score"] - previous_score,
                2
            )

            if score_change > 0:
                trend = "Improving"

            elif score_change < 0:
                trend = "Declining"

            else:
                trend = "Stable"

        with get_db() as conn:

            conn.execute("""
            INSERT INTO performance_records
            (
                student_id,
                student_name,
                marks,
                attendance,
                score,
                level,
                support_status,
                subjects
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                student_id,
                student_name or "Anonymous",
                marks,
                attendance,
                result["score"],
                result["level"],
                result["support_status"],
                json.dumps(result["subject_analysis"])
            ))

        history = get_student_history(
            student_id,
            student_name if not student_id else None
        )

        result.update({

            "student_name": student_name or "Anonymous",
            "previous_score": previous_score,
            "score_change": score_change,
            "trend": trend,
            "history": history

        })

        return jsonify(result)

    except (ValueError, TypeError, KeyError) as error:

        return jsonify({
            "error": str(error) or "Please enter valid performance details."
        }), 400


# =========================================
# PERFORMANCE HISTORY API
# =========================================

@app.route("/api/performance/history", methods=["GET"])
def performance_history_api():

    student_id = request.args.get("student_id")

    student_name = request.args.get(
        "student_name", ""
    ).strip()

    if student_id:

        try:
            student_id = int(student_id)

        except ValueError:

            return jsonify({
                "error": "Invalid student ID."
            }), 400

        with get_db() as conn:

            student = conn.execute("""
            SELECT id
            FROM students
            WHERE id = ?
            """, (student_id,)).fetchone()

        if not student:

            return jsonify({
                "error": "Student not found."
            }), 404

        history = get_student_history(
            student_id=student_id
        )

    elif student_name:

        history = get_student_history(
            student_name=student_name
        )

    else:

        return jsonify({
            "error": "Select a student or enter a student name."
        }), 400

    return jsonify({
        "history": history,
        "total_records": len(history)
    })


# =========================================
# RESUME ANALYZER API
# =========================================

@app.route("/api/resume", methods=["POST"])
def resume_api():

    file = request.files.get("resume")

    role = request.form.get(
        "role",
        "Python Developer"
    )

    if not file or not file.filename:

        return jsonify({
            "error": "Please upload a resume."
        }), 400

    filename = secure_filename(file.filename)

    extension = os.path.splitext(filename)[1].lower()

    if extension not in {".pdf", ".txt"}:

        return jsonify({
            "error": "Only PDF and TXT files are supported."
        }), 400

    path = os.path.join(
        app.config["UPLOAD_FOLDER"],
        filename
    )

    try:

        file.save(path)

        resume_text = extract_resume_text(path)

        if not resume_text.strip():

            return jsonify({
                "error": "Could not extract text from this file."
            }), 400

        result = analyze_resume(
            resume_text,
            role
        )

        return jsonify(result)

    except Exception as error:

        app.logger.exception("Resume processing error")

        return jsonify({
            "error": "Resume processing failed. Please try another PDF or TXT file."
        }), 400

    finally:

        if os.path.exists(path):
            os.remove(path)


# =========================================
# CAREER RECOMMENDATION API
# =========================================

@app.route("/api/career", methods=["POST"])
def career_api():

    data = request.get_json(silent=True) or {}

    skills = data.get("skills", "")
    interests = data.get("interests", "")

    if not str(skills).strip() and not str(interests).strip():

        return jsonify({
            "error": "Please enter your skills or interests."
        }), 400

    result = recommend_careers(
        skills,
        interests
    )

    return jsonify({
        "recommendations": result
    })


# =========================================
# PERSONALIZED LEARNING PATH API
# =========================================

@app.route("/api/learning", methods=["POST"])
def learning_api():

    data = request.get_json(silent=True) or {}

    career = data.get(
        "career",
        "Python Developer"
    )

    result = generate_learning_path(career)

    return jsonify(result)


# =========================================
# ADMISSION ASSISTANT API
# =========================================

@app.route("/api/admission", methods=["POST"])
def admission_api():

    data = request.get_json(silent=True) or {}

    question = data.get("question", "")

    if not isinstance(question, str) or not question.strip():

        return jsonify({
            "success": False,
            "error": "Please enter your question."
        }), 400

    result = get_admission_response(question.strip())

    # New admission module returns a dictionary.
    # Keep compatibility if an older version returns a string.

    if isinstance(result, dict):

        result.setdefault("success", True)

        return jsonify(result)

    return jsonify({
        "success": True,
        "answer": result,
        "category": "General"
    })


# =========================================
# INTERVIEW PREPARATION API
# =========================================

@app.route("/api/interview", methods=["POST"])
def interview_api():

    data = request.get_json(silent=True) or {}

    try:

        role = data.get(
            "role",
            "Python Developer"
        )

        difficulty = data.get(
            "difficulty",
            "All"
        )

        category = data.get(
            "category",
            "All"
        )

        limit = data.get(
            "limit",
            0
        )

        # Validate question limit

        try:

            limit = int(limit)

        except (ValueError, TypeError):

            limit = 0

        if limit < 0:
            limit = 0

        # Generate filtered interview questions

        result = generate_questions(
            role,
            difficulty,
            category,
            limit
        )

        if not isinstance(result, dict):

            raise TypeError(
                "Interview module returned an invalid response."
            )

        result["success"] = True

        return jsonify(result)

    except Exception as error:

        app.logger.exception("Interview API Error")

        return jsonify({

            "success": False,

            "error": "Unable to generate interview questions."

        }), 500


# =========================================
# ERROR HANDLING
# =========================================

@app.errorhandler(404)
def page_not_found(error):

    return render_template("index.html"), 404


@app.errorhandler(413)
def file_too_large(error):

    return jsonify({
        "error": "File size must be below 5 MB."
    }), 413


# =========================================
# APPLICATION START
# =========================================

if __name__ == "__main__":

    initialize_database()

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
