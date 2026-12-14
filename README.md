# EduCareer AI 🎓

### AI-Powered Education & Career Intelligence Platform

EduCareer AI is a web-based student support platform designed to bring academic management and career preparation features together in one application.

It helps students analyze their academic performance, review resumes, explore career options, follow structured learning paths, and practise interview questions.

## 🚀 Features

The application consists of seven major modules:

1. **AI Admission Assistant** – Provides predefined admission-related information and guidance.
2. **Smart Student Management** – Add, view, search, edit, filter, and delete student records.
3. **Student Performance Analytics** – Analyzes marks and attendance and provides improvement suggestions.
4. **AI Resume Analyzer** – Extracts resume text, identifies skills, and provides improvement feedback.
5. **Career Recommendation Engine** – Suggests career options based on skills and interests.
6. **Personalized Learning Path** – Provides beginner, intermediate, and advanced learning roadmaps.
7. **AI Interview Preparation** – Provides role-based interview questions with difficulty and category filters.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| Flask | Web framework |
| HTML | Webpage structure |
| CSS | Styling and responsive design |
| JavaScript | Interactive functionality |
| SQLite | Database management |
| PyPDF2 | PDF text extraction |

## 📂 Project Structure

```text
Student_career_ai/
│
├── app.py
├── database.db
├── requirements.txt
│
├── templates/
│   ├── index.html
│   ├── dashboard.html
│   ├── admission.html
│   ├── students.html
│   ├── performance.html
│   ├── resume.html
│   ├── career.html
│   ├── learning.html
│   └── interview.html
│
├── static/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   └── uploads/
│
└── modules/
    ├── performance.py
    ├── career.py
    ├── learning_path.py
    ├── resume_analyzer.py
    ├── admission.py
    └── interview.py
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open the Project Folder

```bash
cd Student_career_ai
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Run the Application

```bash
python app.py
```

### 5. Open in Browser

```text
http://127.0.0.1:5000
```

## 🧠 Working Methodology

EduCareer AI uses rule-based processing, keyword matching, weighted scoring, predefined knowledge bases, and structured recommendations.

The current version does not use a separately trained Machine Learning model. Its scores and recommendations are intended for student guidance.

## 🔮 Future Enhancements

- Integration of trained Machine Learning models.
- Advanced Natural Language Processing.
- Secure student authentication.
- Live admission information through official sources.
- Cloud deployment.
- Advanced student progress reports.

## 👩‍💻 Project Information

**Project Name:** EduCareer AI

**Project Type:** Full-Stack Web Application

**Domain:** Education and Career Guidance

**Backend:** Python Flask

**Database:** SQLite

## 📌 Conclusion

EduCareer AI aims to simplify academic management and career preparation by providing multiple student support features through a single web application.

This project demonstrates practical implementation of Python, Flask, frontend technologies, database management, and rule-based intelligent systems.

---

**Developed as an academic project.**
