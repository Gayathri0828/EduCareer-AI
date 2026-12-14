
def predict_performance(marks, attendance):
    """
    Maintains compatibility with the existing Flask API.
    Returns an indicative performance assessment.
    """

    marks = float(marks)
    attendance = float(attendance)

    if not 0 <= marks <= 100:
        raise ValueError("Marks must be between 0 and 100.")

    if not 0 <= attendance <= 100:
        raise ValueError("Attendance must be between 0 and 100.")

    score = (marks * 0.75) + (attendance * 0.25)

    if score >= 85:
        level = "Excellent"
        suggestion = (
            "Maintain your academic performance "
            "and explore advanced concepts."
        )
    elif score >= 70:
        level = "Good"
        suggestion = (
            "Improve practical knowledge and "
            "maintain consistency."
        )
    elif score >= 50:
        level = "Average"
        suggestion = (
            "Focus on weak subjects and follow "
            "a regular study schedule."
        )
    else:
        level = "Needs Improvement"
        suggestion = (
            "Follow a structured learning plan "
            "and seek academic support."
        )

    return {
        "score": round(score, 2),
        "level": level,
        "suggestion": suggestion,
        "message": (
            "This is an indicative performance estimate, "
            "not a validated prediction."
        )
    }


def analyze_performance(marks, attendance, subjects=None):
    """
    Provides an expanded academic performance analysis.

    marks: Overall academic marks (0-100)
    attendance: Attendance percentage (0-100)
    subjects: List of dictionaries containing subject and marks.
    """

    result = predict_performance(marks, attendance)

    marks = float(marks)
    attendance = float(attendance)

    subjects = subjects or []

    subject_analysis = []

    for item in subjects:

        subject_name = str(item.get("name", "")).strip()

        if not subject_name:
            continue

        try:
            subject_marks = float(item.get("marks"))
        except (ValueError, TypeError):
            raise ValueError(
                "Enter valid marks for every subject."
            )

        if not 0 <= subject_marks <= 100:
            raise ValueError(
                "Subject marks must be between 0 and 100."
            )

        if subject_marks >= 85:
            status = "Excellent"
        elif subject_marks >= 70:
            status = "Good"
        elif subject_marks >= 50:
            status = "Average"
        else:
            status = "Needs Improvement"

        subject_analysis.append({
            "name": subject_name,
            "marks": round(subject_marks, 2),
            "status": status
        })

    subject_average = None
    strongest_subject = None
    weakest_subject = None

    if subject_analysis:

        subject_average = round(
            sum(item["marks"] for item in subject_analysis)
            / len(subject_analysis),
            2
        )

        strongest_subject = max(
            subject_analysis,
            key=lambda item: item["marks"]
        )

        weakest_subject = min(
            subject_analysis,
            key=lambda item: item["marks"]
        )

    strengths = []
    improvements = []

    if marks >= 75:
        strengths.append(
            "Good overall academic marks."
        )
    else:
        improvements.append(
            "Work towards improving overall academic marks."
        )

    if attendance >= 85:
        strengths.append(
            "Excellent attendance consistency."
        )
    elif attendance >= 75:
        strengths.append(
            "Attendance is within the expected range."
        )
    else:
        improvements.append(
            "Improve attendance and attend classes regularly."
        )

    if subject_analysis:

        for subject in subject_analysis:

            if subject["marks"] >= 85:
                strengths.append(
                    f"Strong performance in {subject['name']}."
                )

            elif subject["marks"] < 50:
                improvements.append(
                    f"Give additional attention to {subject['name']}."
                )

            elif subject["marks"] < 70:
                improvements.append(
                    f"Practise more questions in {subject['name']}."
                )

    risk_reasons = []

    if marks < 50:
        risk_reasons.append("Overall marks are below 50%.")

    if attendance < 75:
        risk_reasons.append("Attendance is below 75%.")

    if weakest_subject and weakest_subject["marks"] < 50:
        risk_reasons.append(
            f"Low marks in {weakest_subject['name']}."
        )

    if risk_reasons:
        support_status = "Needs Academic Attention"
    elif result["score"] >= 70:
        support_status = "On Track"
    else:
        support_status = "Monitor Progress"

    if not strengths:
        strengths.append(
            "There is an opportunity to build stronger academic habits."
        )

    if not improvements:
        improvements.append(
            "Continue practising and maintain consistent study habits."
        )

    return {
        **result,

        "attendance_status": (
            "Good" if attendance >= 75
            else "Below Recommended Level"
        ),

        "support_status": support_status,

        "risk_reasons": risk_reasons,

        "strengths": strengths,

        "improvements": improvements,

        "subject_average": subject_average,

        "strongest_subject": strongest_subject,

        "weakest_subject": weakest_subject,

        "subject_analysis": subject_analysis,

        "message": (
            "This assessment uses a transparent rule-based rubric. "
            "It is not a validated machine-learning prediction "
            "or a substitute for academic guidance."
        )
    }
