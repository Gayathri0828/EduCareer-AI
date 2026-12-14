
import re


ADMISSION_KNOWLEDGE = {

    "eligibility": {
        "keywords": [
            "eligibility", "eligible", "qualification",
            "qualify", "criteria", "requirements",
            "marks required", "percentage"
        ],
        "answer": (
            "Admission eligibility depends on the institution, "
            "course and admission category.\n\n"
            "Generally, institutions may consider:\n"
            "1. Previous academic qualification.\n"
            "2. Minimum qualifying marks.\n"
            "3. Entrance examination scores, if applicable.\n"
            "4. Category-specific requirements, if applicable.\n\n"
            "Please check the latest official admission notification "
            "for exact eligibility conditions."
        )
    },

    "documents": {
        "keywords": [
            "documents", "certificates", "papers",
            "required documents", "document list"
        ],
        "answer": (
            "Commonly required admission documents include:\n\n"
            "1. Previous academic marksheets.\n"
            "2. Transfer Certificate (TC).\n"
            "3. Identity proof, where required.\n"
            "4. Passport-size photographs.\n"
            "5. Study or bonafide certificates, if required.\n"
            "6. Caste or income certificates, if applicable.\n"
            "7. Entrance examination rank card, if applicable.\n\n"
            "The exact list varies by institution and programme."
        )
    },

    "application": {
        "keywords": [
            "apply", "application", "registration",
            "admission process", "how to join",
            "how can i get admission"
        ],
        "answer": (
            "General admission application process:\n\n"
            "1. Visit the institution's official website.\n"
            "2. Read the latest admission notification.\n"
            "3. Check eligibility and important dates.\n"
            "4. Register on the admission portal.\n"
            "5. Complete the application form.\n"
            "6. Upload the required documents.\n"
            "7. Pay the applicable fee through the official portal.\n"
            "8. Save your application acknowledgement.\n\n"
            "Follow the institution's official instructions."
        )
    },

    "scholarship": {
        "keywords": [
            "scholarship", "financial aid", "fee reimbursement",
            "fee concession", "education support",
            "financial assistance"
        ],
        "answer": (
            "Scholarships and fee reimbursement schemes may be "
            "available through government departments, institutions "
            "and other recognised organisations.\n\n"
            "To explore opportunities:\n"
            "1. Check your state scholarship portal.\n"
            "2. Check the National Scholarship Portal.\n"
            "3. Review institution-specific scholarships.\n"
            "4. Verify eligibility, income limits and deadlines.\n"
            "5. Prepare the required supporting documents.\n\n"
            "Scholarship approval depends on the applicable scheme rules."
        )
    },

    "fees": {
        "keywords": [
            "fees", "fee structure", "tuition fee",
            "college fee", "payment", "cost"
        ],
        "answer": (
            "Admission and tuition fees vary according to the "
            "institution, programme and admission category.\n\n"
            "Check the official fee notification for:\n"
            "1. Tuition fees.\n"
            "2. Admission fees.\n"
            "3. Examination fees.\n"
            "4. Hostel and transport charges, if applicable.\n"
            "5. Refund and cancellation rules.\n\n"
            "Do not rely on unofficial fee information."
        )
    },

    "entrance": {
        "keywords": [
            "entrance exam", "entrance test", "exam",
            "eapcet", "eamcet", "jee", "neet",
            "gate", "rank", "counselling"
        ],
        "answer": (
            "Entrance examination requirements depend on the course "
            "and institution.\n\n"
            "Students should:\n"
            "1. Identify the required entrance examination.\n"
            "2. Check the official examination notification.\n"
            "3. Review the syllabus and eligibility.\n"
            "4. Track examination and counselling dates.\n"
            "5. Follow the official counselling instructions.\n\n"
            "Exam-specific requirements and admission rules may change."
        )
    },

    "courses": {
        "keywords": [
            "courses", "programmes", "programs",
            "branches", "departments", "btech",
            "degree", "engineering"
        ],
        "answer": (
            "Institutions may offer different undergraduate and "
            "postgraduate programmes.\n\n"
            "Before choosing a course, review:\n"
            "1. Course curriculum.\n"
            "2. Eligibility requirements.\n"
            "3. Duration of the programme.\n"
            "4. Available specialisations.\n"
            "5. Official fee structure.\n"
            "6. Career opportunities.\n\n"
            "Visit the institution's official website for its current "
            "list of available programmes."
        )
    },

    "deadlines": {
        "keywords": [
            "deadline", "last date", "important dates",
            "admission date", "closing date",
            "when to apply", "start date"
        ],
        "answer": (
            "Admission dates and deadlines vary by institution "
            "and admission cycle.\n\n"
            "Check the official notification for:\n"
            "1. Application start date.\n"
            "2. Application closing date.\n"
            "3. Entrance examination dates.\n"
            "4. Counselling schedule.\n"
            "5. Document verification dates.\n\n"
            "Always follow the latest official schedule."
        )
    },

    "hostel": {
        "keywords": [
            "hostel", "accommodation",
            "hostel facilities", "transport"
        ],
        "answer": (
            "Hostel and transport facilities depend on the institution.\n\n"
            "Contact the institution to confirm:\n"
            "1. Hostel availability.\n"
            "2. Accommodation charges.\n"
            "3. Hostel application process.\n"
            "4. Food and other facilities.\n"
            "5. Transport availability and charges."
        )
    }
}


def normalize_question(question):

    question = str(question).lower().strip()

    question = re.sub(r"[^a-z0-9\s]", " ", question)

    question = re.sub(r"\s+", " ", question)

    return question


def get_admission_response(question):

    if not question or not str(question).strip():
        return {
            "success": False,
            "category": "General",
            "answer": "Please enter an admission-related question.",
            "suggestions": []
        }

    normalized_question = normalize_question(question)

    best_category = None
    best_score = 0

    for category, details in ADMISSION_KNOWLEDGE.items():

        score = 0

        for keyword in details["keywords"]:

            normalized_keyword = normalize_question(keyword)

            if normalized_keyword in normalized_question:
                score += len(normalized_keyword.split())

        if score > best_score:
            best_score = score
            best_category = category

    if best_category:

        answer = ADMISSION_KNOWLEDGE[best_category]["answer"]

        return {
            "success": True,
            "category": best_category.title(),
            "answer": answer,
            "suggestions": [
                "What documents are required?",
                "How can I apply for admission?",
                "Are scholarships available?"
            ]
        }

    return {
        "success": True,
        "category": "General Guidance",
        "answer": (
            "Welcome to EduCareer AI Admission Assistant!\n\n"
            "I can currently help with:\n"
            "1. Admission eligibility.\n"
            "2. Required documents.\n"
            "3. Application procedures.\n"
            "4. Scholarships and fee reimbursement.\n"
            "5. Fee structure.\n"
            "6. Entrance examinations.\n"
            "7. Courses and programmes.\n"
            "8. Admission deadlines.\n"
            "9. Hostel facilities.\n\n"
            "Please ask a question related to one of these topics. "
            "For institution-specific information, check official sources."
        ),
        "suggestions": [
            "What is the eligibility for BTech?",
            "What documents are required?",
            "How can I apply for admission?"
        ]
    }
