
// ---------------- API HELPER ----------------

async function sendRequest(url, data) {

    const response = await fetch(url, {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(data)

    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "Request failed");
    }

    return result;
}


function displayResult(id, html) {

    document.getElementById(id).innerHTML = html;

}


// ---------------- ADMISSION ASSISTANT ----------------

function setAdmissionQuestion(question) {

    document.getElementById(
        "admissionQuestion"
    ).value = question;

}


async function askAdmission() {

    const question = document.getElementById(
        "admissionQuestion"
    ).value;

    try {

        const result = await sendRequest(
            "/api/admission",
            { question: question }
        );

        displayResult(
            "admissionResult",

            `<div class="result-card">
                <h3>✦ Admission Guidance</h3>
                <p>${escapeHTML(result.answer)}</p>
            </div>`
        );

    }

    catch (error) {

        alert(error.message);

    }

}


// ---------------- STUDENT MANAGEMENT ----------------

const studentForm = document.getElementById("studentForm");

if (studentForm) {

    studentForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const formData = new FormData(studentForm);

        const data = Object.fromEntries(formData.entries());

        try {

            const result = await sendRequest(
                "/api/students",
                data
            );

            document.getElementById(
                "studentMessage"
            ).innerHTML = `
                <div class="result-card">
                    ${escapeHTML(result.message)}
                </div>
            `;

            studentForm.reset();

            window.location.reload();

        }

        catch (error) {

            alert(error.message);

        }

    });

}


async function deleteStudent(id) {

    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    try {

        const response = await fetch(
            `/api/students/${id}`,
            { method: "DELETE" }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Delete failed");
        }

        window.location.reload();

    }

    catch (error) {

        alert(error.message);

    }

}


// ---------------- PERFORMANCE PREDICTION ----------------

async function predictPerformance() {

    const marks = document.getElementById(
        "performanceMarks"
    ).value;

    const attendance = document.getElementById(
        "performanceAttendance"
    ).value;

    if (marks === "" || attendance === "") {

        alert("Please enter marks and attendance.");

        return;

    }

    try {

        const result = await sendRequest(
            "/api/performance",
            {
                marks: marks,
                attendance: attendance
            }
        );

        displayResult(
            "performanceResult",

            `<div class="result-card">

                <h3>Performance Analysis</h3>

                <h2>${escapeHTML(String(result.score))}%</h2>

                <span class="score">
                    ${escapeHTML(result.level)}
                </span>

                <p>${escapeHTML(result.suggestion)}</p>

                <small>${escapeHTML(result.message)}</small>

            </div>`
        );

    }

    catch (error) {

        alert(error.message);

    }

}


// ---------------- RESUME ANALYZER ----------------

const resumeForm = document.getElementById("resumeForm");

if (resumeForm) {

    resumeForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const formData = new FormData(resumeForm);

        try {

            const response = await fetch(
                "/api/resume",
                {
                    method: "POST",
                    body: formData
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Resume analysis failed");
            }

            displayResult(
                "resumeResult",

                `<div class="result-card">

                    <h3>Resume Analysis Results</h3>

                    <h2>${result.score}%</h2>

                    <p><strong>Matched Skills:</strong></p>

                    <p>${result.matched.map(escapeHTML).join(", ") || "None identified"}</p>

                    <p><strong>Skills to consider:</strong></p>

                    <p>${result.missing.map(escapeHTML).join(", ") || "No keyword gaps identified"}</p>

                    <h3>Improvement Suggestions</h3>

                    ${result.suggestions.map(
                        s => `<div class="result-item">${escapeHTML(s)}</div>`
                    ).join("")}

                    <small>${escapeHTML(result.note)}</small>

                </div>`
            );

        }

        catch (error) {

            alert(error.message);

        }

    });

}


// ---------------- CAREER RECOMMENDATION ----------------

async function recommendCareer() {

    const skills = document.getElementById(
        "careerSkills"
    ).value;

    const interests = document.getElementById(
        "careerInterests"
    ).value;

    try {

        const result = await sendRequest(
            "/api/career",
            {
                skills: skills,
                interests: interests
            }
        );

        const html = result.recommendations.map(item => {

            return `
                <div class="result-item">

                    <strong>${escapeHTML(item.career)}</strong>

                    <span class="score">
                        ${item.score}% match
                    </span>

                    <small>
                        Matched skills:
                        ${item.matched_skills.map(escapeHTML).join(", ") || "Explore related skills"}
                    </small>

                </div>
            `;

        }).join("");

        displayResult(
            "careerResult",

            `<div class="result-card">
                <h3>Your Career Recommendations</h3>
                ${html}
                <small>These are skill-matching suggestions, not guaranteed career outcomes.</small>
            </div>`
        );

    }

    catch (error) {

        alert(error.message);

    }

}


// ---------------- LEARNING PATH ----------------

async function generateLearningPath() {

    const career = document.getElementById(
        "learningCareer"
    ).value;

    try {

        const result = await sendRequest(
            "/api/learning",
            { career: career }
        );

        const steps = result.steps.map((step, index) => {

            return `
                <div class="result-item">

                    <strong>Step ${index + 1}</strong>

                    <p>${escapeHTML(step)}</p>

                </div>
            `;

        }).join("");

        displayResult(
            "learningResult",

            `<div class="result-card">

                <h3>${escapeHTML(result.career)} Learning Roadmap</h3>

                <p>Suggested duration: ${escapeHTML(result.duration)}</p>

                ${steps}

            </div>`
        );

    }

    catch (error) {

        alert(error.message);

    }

}


// ---------------- INTERVIEW PREPARATION ----------------

async function generateInterview() {

    const role = document.getElementById(
        "interviewRole"
    ).value;

    try {

        const result = await sendRequest(
            "/api/interview",
            { role: role }
        );

        const questions = result.questions.map(
            (question, index) => {

                return `
                    <div class="result-item">

                        <strong>Question ${index + 1}</strong>

                        <p>${escapeHTML(question)}</p>

                    </div>
                `;

            }
        ).join("");

        displayResult(
            "interviewResult",

            `<div class="result-card">

                <h3>${escapeHTML(role)} Interview Questions</h3>

                ${questions}

                <p><strong>Interview Tip:</strong></p>

                <p>Explain the concept, give an example and mention its practical application.</p>

            </div>`
        );

    }

    catch (error) {

        alert(error.message);

    }

}


// ---------------- HTML OUTPUT SAFETY ----------------

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function(character) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];

    });

}
