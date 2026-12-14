
import re


CAREER_DATA = {
    "Python Developer": {
        "category": "Software Development",
        "keywords": ["python", "programming", "flask", "django", "oop", "api"],
        "learn": ["Advanced Python", "OOP", "Flask or Django", "REST APIs", "Git"]
    },
    "Java Developer": {
        "category": "Software Development",
        "keywords": ["java", "programming", "oop", "spring", "collections"],
        "learn": ["Core Java", "Collections", "Spring Boot", "SQL", "DSA"]
    },
    "C/C++ Developer": {
        "category": "Software Development",
        "keywords": ["c", "c++", "cpp", "programming", "pointers", "oop"],
        "learn": ["C/C++", "Pointers", "Memory Management", "DSA", "STL"]
    },
    "Full Stack Developer": {
        "category": "Software Development",
        "keywords": ["html", "css", "javascript", "react", "python", "node", "sql"],
        "learn": ["Frontend Development", "Backend Development", "Databases", "APIs", "Deployment"]
    },
    "Backend Developer": {
        "category": "Software Development",
        "keywords": ["python", "java", "node", "sql", "api", "database", "server"],
        "learn": ["Backend Frameworks", "REST APIs", "SQL", "Authentication", "Deployment"]
    },
    "Frontend Developer": {
        "category": "Web Development",
        "keywords": ["html", "css", "javascript", "react", "web", "ui"],
        "learn": ["JavaScript", "Responsive Design", "React", "APIs", "Accessibility"]
    },
    "React Developer": {
        "category": "Web Development",
        "keywords": ["javascript", "react", "html", "css", "frontend", "jsx"],
        "learn": ["React Hooks", "State Management", "Routing", "APIs", "Testing"]
    },
    "Web Developer": {
        "category": "Web Development",
        "keywords": ["html", "css", "javascript", "web", "frontend", "backend"],
        "learn": ["HTML", "CSS", "JavaScript", "Responsive Design", "Backend Basics"]
    },
    "AI Engineer": {
        "category": "Artificial Intelligence",
        "keywords": ["python", "ai", "artificial intelligence", "machine learning", "nlp"],
        "learn": ["Python", "Machine Learning", "Deep Learning", "NLP", "AI Projects"]
    },
    "Machine Learning Engineer": {
        "category": "Artificial Intelligence",
        "keywords": ["python", "machine learning", "statistics", "scikit-learn", "pandas"],
        "learn": ["Python", "Statistics", "ML Algorithms", "Model Evaluation", "Deployment"]
    },
    "Deep Learning Engineer": {
        "category": "Artificial Intelligence",
        "keywords": ["python", "deep learning", "neural networks", "tensorflow", "pytorch"],
        "learn": ["Neural Networks", "TensorFlow or PyTorch", "CNNs", "Transformers", "Model Optimization"]
    },
    "NLP Engineer": {
        "category": "Artificial Intelligence",
        "keywords": ["python", "nlp", "language models", "machine learning", "text processing"],
        "learn": ["Text Processing", "NLP", "Transformers", "Embeddings", "Model Evaluation"]
    },
    "Data Analyst": {
        "category": "Data and Analytics",
        "keywords": ["sql", "excel", "statistics", "python", "pandas", "data analysis"],
        "learn": ["Advanced SQL", "Excel", "Statistics", "Power BI", "Data Storytelling"]
    },
    "Data Scientist": {
        "category": "Data and Analytics",
        "keywords": ["python", "sql", "statistics", "machine learning", "pandas", "data science"],
        "learn": ["Statistics", "Python", "SQL", "Machine Learning", "Data Visualization"]
    },
    "Data Engineer": {
        "category": "Data and Analytics",
        "keywords": ["python", "sql", "databases", "etl", "data pipelines", "cloud"],
        "learn": ["Advanced SQL", "Python", "ETL", "Data Warehousing", "Cloud Platforms"]
    },
    "Business Analyst": {
        "category": "Data and Analytics",
        "keywords": ["business analysis", "excel", "sql", "communication", "data", "requirements"],
        "learn": ["Requirement Analysis", "Excel", "SQL", "Documentation", "Communication"]
    },
    "Power BI Developer": {
        "category": "Data and Analytics",
        "keywords": ["power bi", "excel", "sql", "data visualization", "dax", "dashboard"],
        "learn": ["Power BI", "DAX", "Power Query", "SQL", "Dashboard Design"]
    },
    "Database Administrator": {
        "category": "Database",
        "keywords": ["sql", "database", "mysql", "postgresql", "backup", "performance"],
        "learn": ["Database Design", "SQL", "Backup and Recovery", "Security", "Performance Tuning"]
    },
    "SQL Developer": {
        "category": "Database",
        "keywords": ["sql", "mysql", "postgresql", "database", "queries", "plsql"],
        "learn": ["Advanced SQL", "Joins", "Stored Procedures", "Indexes", "Database Design"]
    },
    "Cybersecurity Analyst": {
        "category": "Cybersecurity",
        "keywords": ["cybersecurity", "networking", "linux", "security", "python"],
        "learn": ["Networking", "Linux", "Security Fundamentals", "Risk Assessment", "Security Monitoring"]
    },
    "Security Engineer": {
        "category": "Cybersecurity",
        "keywords": ["security", "networking", "linux", "cloud", "programming", "encryption"],
        "learn": ["Network Security", "Secure Coding", "Cloud Security", "Identity Management", "Security Testing"]
    },
    "Cloud Engineer": {
        "category": "Cloud and DevOps",
        "keywords": ["cloud", "aws", "azure", "gcp", "linux", "networking"],
        "learn": ["Cloud Fundamentals", "AWS or Azure", "Networking", "Linux", "Cloud Security"]
    },
    "DevOps Engineer": {
        "category": "Cloud and DevOps",
        "keywords": ["devops", "docker", "kubernetes", "linux", "git", "ci/cd"],
        "learn": ["Linux", "Git", "Docker", "CI/CD", "Kubernetes"]
    },
    "Site Reliability Engineer": {
        "category": "Cloud and DevOps",
        "keywords": ["linux", "cloud", "monitoring", "python", "networking", "devops"],
        "learn": ["Linux", "Monitoring", "Automation", "Cloud", "Incident Management"]
    },
    "Android Developer": {
        "category": "Mobile Development",
        "keywords": ["android", "java", "kotlin", "mobile", "app development"],
        "learn": ["Kotlin", "Android SDK", "UI Development", "APIs", "App Testing"]
    },
    "Flutter Developer": {
        "category": "Mobile Development",
        "keywords": ["flutter", "dart", "mobile", "android", "ios", "app development"],
        "learn": ["Dart", "Flutter Widgets", "State Management", "APIs", "App Deployment"]
    },
    "iOS Developer": {
        "category": "Mobile Development",
        "keywords": ["ios", "swift", "mobile", "app development", "xcode"],
        "learn": ["Swift", "SwiftUI", "Xcode", "APIs", "iOS App Testing"]
    },
    "QA Automation Engineer": {
        "category": "Software Testing",
        "keywords": ["testing", "python", "selenium", "automation", "pytest", "java"],
        "learn": ["Testing Fundamentals", "Python or Java", "Selenium", "Pytest", "API Testing"]
    },
    "Manual Tester": {
        "category": "Software Testing",
        "keywords": ["testing", "test cases", "manual testing", "bug reporting", "qa"],
        "learn": ["Test Case Design", "Bug Reporting", "SDLC", "STLC", "API Testing"]
    },
    "UI/UX Designer": {
        "category": "Design",
        "keywords": ["ui", "ux", "figma", "design", "prototyping", "creativity"],
        "learn": ["Design Principles", "Figma", "Wireframing", "Prototyping", "User Research"]
    },
    "Product Analyst": {
        "category": "Product and Business",
        "keywords": ["analytics", "sql", "data", "business", "communication", "product"],
        "learn": ["SQL", "Product Metrics", "Data Analysis", "Experimentation", "Communication"]
    },
    "Product Manager": {
        "category": "Product and Business",
        "keywords": ["product", "business", "communication", "planning", "analytics", "leadership"],
        "learn": ["Product Strategy", "User Research", "Roadmapping", "Analytics", "Communication"]
    },
    "Robotics Engineer": {
        "category": "Emerging Technology",
        "keywords": ["robotics", "python", "c++", "electronics", "automation", "iot"],
        "learn": ["C++", "Python", "Electronics", "Control Systems", "Robotics Frameworks"]
    },
    "IoT Developer": {
        "category": "Emerging Technology",
        "keywords": ["iot", "python", "c", "electronics", "sensors", "embedded"],
        "learn": ["Embedded Programming", "Sensors", "Microcontrollers", "Networking", "IoT Security"]
    },
    "Quantum Computing Researcher": {
        "category": "Emerging Technology",
        "keywords": ["quantum computing", "qiskit", "python", "physics", "linear algebra", "algorithms"],
        "learn": ["Linear Algebra", "Quantum Mechanics Basics", "Quantum Circuits", "Qiskit", "Quantum Algorithms"]
    }
}


# Common variations to improve keyword recognition.
ALIASES = {
    "py": "python",
    "js": "javascript",
    "javascript programming": "javascript",
    "machine learning": "machine learning",
    "ml": "machine learning",
    "ai": "artificial intelligence",
    "powerbi": "power bi",
    "postgres": "postgresql",
    "sklearn": "scikit-learn",
    "scikit learn": "scikit-learn",
    "nodejs": "node",
    "node.js": "node",
    "c plus plus": "c++",
    "cpp": "c++",
    "object oriented programming": "oop",
    "rest api": "api",
    "rest apis": "api",
    "web development": "web",
    "data analytics": "data analysis"
}


def normalize_text(value):
    """Convert user input into searchable, normalized text."""
    if isinstance(value, list):
        value = " ".join(str(item) for item in value)
    elif value is None:
        value = ""
    else:
        value = str(value)

    text = value.lower().replace("node.js", "nodejs")

    for original, replacement in ALIASES.items():
        text = re.sub(
            r"(?<![a-z0-9])" + re.escape(original) + r"(?![a-z0-9])",
            replacement,
            text
        )

    return text


def keyword_found(keyword, text):
    """Check a keyword without matching unrelated partial words."""
    keyword = normalize_text(keyword).strip()

    if not keyword:
        return False

    pattern = r"(?<![a-z0-9])" + re.escape(keyword) + r"(?![a-z0-9])"
    return re.search(pattern, text) is not None


def get_readiness(score):
    if score >= 70:
        return "Strong Match"
    elif score >= 40:
        return "Developing"
    return "Beginner"


def create_roadmap(learning_skills):
    """Create a simple ordered learning roadmap."""
    roadmap = []

    for index, skill in enumerate(learning_skills, start=1):
        roadmap.append({
            "step": index,
            "topic": skill,
            "description": f"Learn the fundamentals of {skill} and practise with small exercises."
        })

    return roadmap


def recommend_careers(skills, interests):
    skills_text = normalize_text(skills)
    interests_text = normalize_text(interests)
    combined_text = f"{skills_text} {interests_text}"

    recommendations = []

    for career, details in CAREER_DATA.items():
        keywords = details["keywords"]

        matched_skills = [
            keyword for keyword in keywords
            if keyword_found(keyword, skills_text)
        ]

        matched_interests = [
            keyword for keyword in keywords
            if keyword_found(keyword, interests_text)
        ]

        # Skills contribute 70%; interests contribute 30%.
        skill_score = (
            len(matched_skills) / len(keywords)
        ) * 70

        interest_score = (
            len(matched_interests) / len(keywords)
        ) * 30

        score = round(min(100, skill_score + interest_score))

        missing_skills = [
            keyword for keyword in keywords
            if not keyword_found(keyword, combined_text)
        ]

        learning_skills = details["learn"]

        if score >= 70:
            explanation = "Your current skills and interests show a strong match with this career."
        elif score >= 40:
            explanation = "You have some relevant skills or interests. Developing the missing areas may improve your preparation."
        elif score > 0:
            explanation = "This career has a few connections with your profile. Explore its fundamentals before deciding."
        else:
            explanation = "There are no direct keyword matches yet. You can still explore this career if it interests you."

        recommendations.append({
            "career": career,
            "category": details["category"],
            "score": score,
            "readiness": get_readiness(score),
            "readiness_level": get_readiness(score),
            "matched_skills": matched_skills,
            "matched_interests": matched_interests,
            "missing_skills": missing_skills,
            "skills_to_learn": learning_skills,
            "learning_roadmap": create_roadmap(learning_skills),
            "explanation": explanation,
            "skill_score": round(skill_score),
            "interest_score": round(interest_score),
            "total_keywords": len(keywords),
            "match_count": len(set(matched_skills + matched_interests))
        })

    recommendations.sort(
        key=lambda item: (item["score"], item["career"]),
        reverse=True
    )

    matching = [item for item in recommendations if item["score"] > 0]

    if not matching:
        return recommendations[:10]

    return matching[:12]
