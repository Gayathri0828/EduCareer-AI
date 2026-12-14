import os
import re

from PyPDF2 import PdfReader


# --------------------------------------------------
# ROLE-BASED TECHNICAL SKILLS
# --------------------------------------------------

REQUIRED_SKILLS = {
    "Python Developer": [
        "python", "sql", "oops", "flask",
        "django", "git", "rest api", "mysql"
    ],

    "AI / ML Engineer": [
        "python", "machine learning", "numpy",
        "pandas", "scikit-learn", "tensorflow",
        "deep learning", "data preprocessing"
    ],

    "Data Analyst": [
        "python", "sql", "excel", "pandas",
        "statistics", "power bi", "tableau",
        "data visualization"
    ],

    "Frontend Developer": [
        "html", "css", "javascript", "react",
        "git", "responsive design", "bootstrap",
        "typescript"
    ],

    "Backend Developer": [
        "python", "java", "sql", "flask",
        "django", "node.js", "rest api",
        "database", "git"
    ],

    "Java Developer": [
        "java", "oops", "spring boot",
        "sql", "hibernate", "jdbc",
        "data structures", "git"
    ],

    "Cloud Engineer": [
        "aws", "azure", "cloud computing",
        "linux", "docker", "networking",
        "python", "devops"
    ],

    "Cybersecurity Analyst": [
        "cybersecurity", "networking",
        "linux", "ethical hacking",
        "cryptography", "python",
        "security analysis"
    ],

    "Database Developer": [
        "sql", "mysql", "postgresql",
        "database design", "normalization",
        "mongodb", "database management"
    ],

    "QA / Automation Tester": [
        "software testing", "selenium",
        "python", "java", "automation testing",
        "test cases", "pytest", "manual testing"
    ]
}


# --------------------------------------------------
# SKILL ALIASES
# --------------------------------------------------

SKILL_ALIASES = {
    "oops": ["oops", "object oriented programming"],
    "scikit-learn": ["scikit-learn", "sklearn"],
    "rest api": ["rest api", "restful api"],
    "javascript": ["javascript", "js"],
    "node.js": ["node.js", "nodejs"],
    "power bi": ["power bi", "powerbi"],
    "machine learning": ["machine learning", "ml"],
    "deep learning": ["deep learning"],
    "html": ["html", "html5"],
    "css": ["css", "css3"],
    "aws": ["aws", "amazon web services"],
    "azure": ["azure", "microsoft azure"]
}


# --------------------------------------------------
# RESUME SECTION DETECTION
# --------------------------------------------------

SECTION_KEYWORDS = {
    "education": [
        "education", "academic background",
        "qualification", "academics"
    ],

    "skills": [
        "skills", "technical skills",
        "core competencies"
    ],

    "projects": [
        "projects", "academic projects",
        "personal projects"
    ],

    "experience": [
        "experience", "work experience",
        "internship", "employment"
    ],

    "certifications": [
        "certifications", "certificates",
        "courses", "achievements"
    ],

    "summary": [
        "professional summary", "career objective",
        "profile summary", "about me"
    ]
}


ACTION_VERBS = [
    "developed", "created", "designed", "implemented",
    "built", "managed", "analyzed", "improved",
    "automated", "optimized", "configured",
    "maintained", "tested", "deployed", "led"
]


# --------------------------------------------------
# EXTRACT TEXT FROM PDF OR TXT
# --------------------------------------------------

def extract_resume_text(filepath):

    extension = os.path.splitext(filepath)[1].lower()

    if extension == ".pdf":

        reader = PdfReader(filepath)

        if reader.is_encrypted:
            try:
                reader.decrypt("")
            except Exception:
                raise ValueError(
                    "This PDF is password protected. "
                    "Please upload an unlocked PDF."
                )

        pages = []

        for page in reader.pages:
            pages.append(page.extract_text() or "")

        text = "\n".join(pages)

    elif extension == ".txt":

        try:
            with open(filepath, "r", encoding="utf-8") as file:
                text = file.read()

        except UnicodeDecodeError:

            with open(filepath, "r", encoding="latin-1") as file:
                text = file.read()

    else:
        raise ValueError(
            "Only PDF and TXT resumes are supported."
        )

    return text.strip()


# --------------------------------------------------
# HELPER: FIND SKILLS
# --------------------------------------------------

def find_skills(text, skill_list):

    normalized_text = text.lower()
    matched = []

    for skill in skill_list:

        aliases = SKILL_ALIASES.get(
            skill,
            [skill]
        )

        found = False

        for alias in aliases:

            pattern = (
                r"(?<![a-z0-9])"
                + re.escape(alias.lower())
                + r"(?![a-z0-9])"
            )

            if re.search(pattern, normalized_text):
                found = True
                break

        if found:
            matched.append(skill)

    return matched


# --------------------------------------------------
# HELPER: DETECT RESUME SECTIONS
# --------------------------------------------------

def detect_sections(text):

    normalized_text = text.lower()
    detected = []

    for section, keywords in SECTION_KEYWORDS.items():

        for keyword in keywords:

            if keyword in normalized_text:
                detected.append(section)
                break

    return detected


# --------------------------------------------------
# HELPER: CHECK QUANTIFIED ACHIEVEMENTS
# --------------------------------------------------

def has_quantified_achievements(text):

    patterns = [
        r"\b\d+%",
        r"\b\d+\s*(?:users|students|customers|projects)",
        r"\b\d+\s*(?:hours|days|months|years)",
        r"\b\d+(?:\.\d+)?\s*(?:x|times)"
    ]

    return any(
        re.search(pattern, text.lower())
        for pattern in patterns
    )


# --------------------------------------------------
# MAIN RESUME ANALYSIS
# --------------------------------------------------

def analyze_resume(text, role):

    if not isinstance(text, str) or not text.strip():

        raise ValueError(
            "Resume text is empty or could not be extracted."
        )

    available_roles = list(REQUIRED_SKILLS.keys())

    if role not in REQUIRED_SKILLS:
        role = "Python Developer"

    normalized_text = text.lower()

    # 1. Role-specific skill matching

    required_skills = REQUIRED_SKILLS[role]

    matched = find_skills(
        normalized_text,
        required_skills
    )

    missing = [
        skill for skill in required_skills
        if skill not in matched
    ]

    role_skill_score = round(
        len(matched) / len(required_skills) * 100
    )

    # 2. Detect all technical skills

    all_skills = sorted({
        skill
        for skill_list in REQUIRED_SKILLS.values()
        for skill in skill_list
    })

    extracted_skills = find_skills(
        normalized_text,
        all_skills
    )

    # 3. Detect important resume sections

    detected_sections = detect_sections(text)

    important_sections = [
        "education",
        "skills",
        "projects",
        "experience",
        "certifications",
        "summary"
    ]

    missing_sections = [
        section for section in important_sections
        if section not in detected_sections
    ]

    section_score = round(
        len(detected_sections) /
        len(important_sections) * 100
    )

    # 4. Check project and experience content

    has_projects = "projects" in detected_sections
    has_experience = "experience" in detected_sections

    activity_score = 0

    if has_projects:
        activity_score += 60

    if has_experience:
        activity_score += 40

    # 5. Check measurable achievements

    quantified = has_quantified_achievements(text)

    achievement_score = 100 if quantified else 0

    # 6. Check action-oriented language

    action_verbs_found = [
        verb for verb in ACTION_VERBS
        if re.search(
            r"\b" + re.escape(verb) + r"\b",
            normalized_text
        )
    ]

    action_score = min(
        len(action_verbs_found) * 20,
        100
    )

    # 7. Calculate overall resume score

    score = round(
        role_skill_score * 0.40
        + section_score * 0.25
        + activity_score * 0.15
        + achievement_score * 0.10
        + action_score * 0.10
    )

    # 8. Generate strengths

    strengths = []

    if matched:
        strengths.append(
            f"Your resume contains {len(matched)} "
            "skills relevant to the selected role."
        )

    if has_projects:
        strengths.append(
            "A projects section is present."
        )

    if has_experience:
        strengths.append(
            "An experience or internship section is present."
        )

    if quantified:
        strengths.append(
            "Your resume includes measurable achievements."
        )

    if action_verbs_found:
        strengths.append(
            "Action-oriented words are used to describe your work."
        )

    if not strengths:
        strengths.append(
            "Your resume has been uploaded successfully. "
            "Add relevant skills and sections to improve it."
        )

    # 9. Generate improvement suggestions

    suggestions = []

    if missing:
        suggestions.append(
            "Review these skills for the selected role: "
            + ", ".join(missing)
            + ". Include them only if you genuinely know them."
        )

    if missing_sections:
        suggestions.append(
            "Consider adding these sections where relevant: "
            + ", ".join(missing_sections)
            + "."
        )

    if not has_projects:
        suggestions.append(
            "Add academic or personal projects and explain "
            "your contribution."
        )

    if not has_experience:
        suggestions.append(
            "If applicable, include internships, volunteering, "
            "or practical experience."
        )

    if not quantified:
        suggestions.append(
            "Where accurate, include measurable project outcomes "
            "such as time saved or tasks completed."
        )

    if not action_verbs_found:
        suggestions.append(
            "Use clear action words such as Developed, Designed, "
            "Implemented, or Analyzed to describe your work."
        )

    if len(text.split()) < 100:
        suggestions.append(
            "Your resume text is quite short. Check whether "
            "important information is missing."
        )

    if not suggestions:
        suggestions.append(
            "Your resume passed the main checks. "
            "Continue refining clarity, accuracy, and formatting."
        )

    # 10. Score interpretation

    if score >= 80:
        score_label = "Strong"

    elif score >= 60:
        score_label = "Good"

    elif score >= 40:
        score_label = "Needs Improvement"

    else:
        score_label = "Beginner"

    # 11. Return analysis report

    return {

        # Existing response fields - preserved

        "score": score,
        "matched": matched,
        "missing": missing,
        "suggestions": suggestions,

        # New analysis fields

        "role": role,
        "score_label": score_label,
        "role_skill_score": role_skill_score,
        "section_score": section_score,
        "activity_score": activity_score,
        "achievement_score": achievement_score,
        "action_score": action_score,

        "extracted_skills": extracted_skills,
        "detected_sections": detected_sections,
        "missing_sections": missing_sections,

        "strengths": strengths,
        "action_verbs_found": action_verbs_found,

        "total_words": len(text.split()),
        "quantified_achievements": quantified,

        "available_roles": available_roles,

        "note": (
            "This is an explainable, rule-based resume review. "
            "The score is not an official ATS score, hiring decision, "
            "or guarantee of selection."
        )
    }