
LEARNING_PATHS = {
    "Python Developer": {
        "Beginner": [
            "Python syntax, variables and data types",
            "Conditions, loops and functions",
            "Lists, tuples, dictionaries and sets",
            "File handling and exception handling"
        ],
        "Intermediate": [
            "Object Oriented Programming",
            "Modules, packages and virtual environments",
            "SQL and database management",
            "Flask and REST API development"
        ],
        "Advanced": [
            "Django fundamentals",
            "Authentication and application security",
            "Git, GitHub and deployment",
            "Build and deploy a complete Python application"
        ],
        "projects": [
            "Beginner: Student Grade Calculator",
            "Intermediate: Flask-based Task Manager",
            "Advanced: Full-stack Student Management System"
        ]
    },

    "AI / ML Engineer": {
        "Beginner": [
            "Python programming fundamentals",
            "NumPy and Pandas",
            "Mathematics for machine learning",
            "Statistics and probability basics"
        ],
        "Intermediate": [
            "Data cleaning and preprocessing",
            "Supervised learning algorithms",
            "Unsupervised learning algorithms",
            "Scikit-learn and model evaluation"
        ],
        "Advanced": [
            "Neural networks and deep learning",
            "TensorFlow or PyTorch fundamentals",
            "Model deployment and APIs",
            "Build and deploy an AI project"
        ],
        "projects": [
            "Beginner: Exploratory Data Analysis",
            "Intermediate: Student Performance Prediction Model",
            "Advanced: Deploy a Machine Learning Application"
        ]
    },

    "Data Analyst": {
        "Beginner": [
            "Excel fundamentals and formulas",
            "Data types and data cleaning",
            "SQL fundamentals",
            "SQL filtering, sorting and grouping"
        ],
        "Intermediate": [
            "SQL joins and subqueries",
            "Python programming",
            "Pandas and NumPy",
            "Statistics and exploratory data analysis"
        ],
        "Advanced": [
            "Power BI fundamentals",
            "Data visualization and dashboard design",
            "Business reporting and storytelling",
            "Build a complete analytics project"
        ],
        "projects": [
            "Beginner: Excel Sales Report",
            "Intermediate: Python Data Analysis Project",
            "Advanced: Interactive Power BI Dashboard"
        ]
    },

    "Frontend Developer": {
        "Beginner": [
            "HTML elements and page structure",
            "CSS selectors and styling",
            "Flexbox and CSS Grid",
            "Responsive web design"
        ],
        "Intermediate": [
            "JavaScript fundamentals",
            "DOM manipulation and events",
            "Arrays, objects and functions",
            "Fetch API and asynchronous JavaScript"
        ],
        "Advanced": [
            "React components and props",
            "React state and hooks",
            "Routing and API integration",
            "Build and deploy a responsive web application"
        ],
        "projects": [
            "Beginner: Personal Portfolio Website",
            "Intermediate: Interactive Quiz Application",
            "Advanced: React-based Student Dashboard"
        ]
    },

    "Backend Developer": {
        "Beginner": [
            "Python or Java fundamentals",
            "Object Oriented Programming",
            "Data Structures and Algorithms",
            "SQL fundamentals"
        ],
        "Intermediate": [
            "Database design and relationships",
            "Flask or Django fundamentals",
            "REST API development",
            "HTTP methods and JSON"
        ],
        "Advanced": [
            "Authentication and authorization",
            "API validation and error handling",
            "Testing and application security",
            "Deployment and backend project development"
        ],
        "projects": [
            "Beginner: Console-based Library Management",
            "Intermediate: REST API for Student Records",
            "Advanced: Secure Backend for a Learning Platform"
        ]
    }
}


def generate_learning_path(career):
    """
    Generate a structured learning roadmap.

    This is a predefined, rule-based roadmap and not an AI-generated
    or individually validated training recommendation.
    """

    career = str(career or "").strip()

    if career not in LEARNING_PATHS:
        career = "Python Developer"

    details = LEARNING_PATHS[career]

    levels = {}

    for level in ["Beginner", "Intermediate", "Advanced"]:
        topics = details[level]

        weekly_plan = []

        for index, topic in enumerate(topics, start=1):
            weekly_plan.append({
                "week": index,
                "topic": topic,
                "task": (
                    f"Study the fundamentals of {topic}, "
                    "practise with examples, and complete a small exercise."
                ),
                "estimated_hours": 5
            })

        levels[level] = {
            "topics": topics,
            "weekly_plan": weekly_plan,
            "duration": "4 weeks",
            "estimated_hours": 20
        }

    return {
        "career": career,
        "duration": "12 weeks",
        "total_levels": 3,
        "levels": levels,
        "projects": details["projects"],
        "steps": details["Beginner"],
        "message": (
            "Complete the learning levels progressively. "
            "Practise each topic and build projects to apply your knowledge."
        ),
        "disclaimer": (
            "This is a suggested learning roadmap. "
            "Actual learning time depends on your background and practice."
        )
    }
