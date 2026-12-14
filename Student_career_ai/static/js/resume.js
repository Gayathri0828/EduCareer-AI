
const resumeForm = document.getElementById("resumeForm");

if (resumeForm) {

    resumeForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const fileInput = document.getElementById("resumeFile");
        const roleInput = document.getElementById("resumeRole");

        const loading = document.getElementById("resumeLoading");
        const errorBox = document.getElementById("resumeError");
        const results = document.getElementById("resumeResults");

        errorBox.textContent = "";
        errorBox.className = "";
        results.style.display = "none";

        if (!fileInput.files.length) {
            showResumeError("Please select a resume file.");
            return;
        }

        const file = fileInput.files[0];

        const allowedExtensions = ["pdf", "txt"];
        const extension = file.name.split(".").pop().toLowerCase();

        if (!allowedExtensions.includes(extension)) {
            showResumeError("Only PDF and TXT files are supported.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showResumeError("File size must be below 5 MB.");
            return;
        }

        const formData = new FormData();

        formData.append("resume", file);
        formData.append("role", roleInput.value);

        loading.style.display = "block";

        try {

            const response = await fetch("/api/resume", {
                method: "POST",
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "Resume analysis failed."
                );
            }

            displayResumeResults(data);

        } catch (error) {

            showResumeError(error.message);

        } finally {

            loading.style.display = "none";

        }

    });

}


function showResumeError(message) {

    const errorBox = document.getElementById("resumeError");

    errorBox.textContent = message;
    errorBox.className = "resume-error";

}


function addTextList(elementId, items, emptyMessage) {

    const container = document.getElementById(elementId);

    container.replaceChildren();

    if (!items || items.length === 0) {

        const message = document.createElement("p");
        message.textContent = emptyMessage;

        container.appendChild(message);
        return;
    }

    items.forEach(item => {

        const tag = document.createElement("span");

        tag.className = "resume-tag";
        tag.textContent = item;

        container.appendChild(tag);

    });

}


function addList(elementId, items, emptyMessage) {

    const container = document.getElementById(elementId);

    container.replaceChildren();

    if (!items || items.length === 0) {

        const li = document.createElement("li");
        li.textContent = emptyMessage;

        container.appendChild(li);
        return;
    }

    items.forEach(item => {

        const li = document.createElement("li");
        li.textContent = item;

        container.appendChild(li);

    });

}


function displayResumeResults(data) {

    const results = document.getElementById("resumeResults");

    document.getElementById("resumeScore").textContent =
        `${data.score}%`;

    document.getElementById("resumeScoreLabel").textContent =
        data.score_label || "Analysis Complete";

    document.getElementById("resumeRoleText").textContent =
        `Target role: ${data.role}`;

    document.getElementById("resumeScoreDescription").textContent =
        "Your score is based on role skills, resume sections, " +
        "project and experience content, achievements, and action words.";

    document.getElementById("resumeWordCount").textContent =
        data.total_words ?? 0;

    document.getElementById("resumeMatchedCount").textContent =
        data.matched?.length ?? 0;

    document.getElementById("resumeSectionCount").textContent =
        data.detected_sections?.length ?? 0;


    // Matched and missing skills

    addTextList(
        "resumeMatchedSkills",
        data.matched,
        "No matching skills detected."
    );

    const missingContainer =
        document.getElementById("resumeMissingSkills");

    missingContainer.replaceChildren();

    if (!data.missing || data.missing.length === 0) {

        const message = document.createElement("p");
        message.textContent = "All listed role skills were detected.";

        missingContainer.appendChild(message);

    } else {

        data.missing.forEach(skill => {

            const tag = document.createElement("span");

            tag.className = "resume-tag missing";
            tag.textContent = skill;

            missingContainer.appendChild(tag);

        });

    }


    // All extracted skills

    addTextList(
        "resumeExtractedSkills",
        data.extracted_skills,
        "No listed technical skills detected."
    );


    // Detected sections

    addTextList(
        "resumeDetectedSections",
        data.detected_sections,
        "No standard sections detected."
    );

    document.getElementById("resumeMissingSectionsText").textContent =
        data.missing_sections?.length
            ? "Sections to consider: " +
              data.missing_sections.join(", ")
            : "All checked sections were detected.";


    // Strengths and suggestions

    addList(
        "resumeStrengths",
        data.strengths,
        "No additional strengths detected."
    );

    addList(
        "resumeSuggestions",
        data.suggestions,
        "No additional suggestions."
    );


    // Score breakdown

    const metrics = [
        ["Role Skill Match", data.role_skill_score],
        ["Resume Sections", data.section_score],
        ["Projects and Experience", data.activity_score],
        ["Measurable Achievements", data.achievement_score],
        ["Action-oriented Language", data.action_score]
    ];

    const breakdown =
        document.getElementById("resumeScoreBreakdown");

    breakdown.replaceChildren();

    metrics.forEach(([label, score]) => {

        const safeScore = Math.max(
            0,
            Math.min(100, Number(score) || 0)
        );

        const metric = document.createElement("div");
        metric.className = "resume-metric";

        const header = document.createElement("div");
        header.className = "resume-metric-header";

        const name = document.createElement("strong");
        name.textContent = label;

        const value = document.createElement("span");
        value.textContent = `${safeScore}%`;

        header.append(name, value);

        const progress = document.createElement("div");
        progress.className = "resume-progress";

        const fill = document.createElement("div");
        fill.className = "resume-progress-fill";
        fill.style.width = `${safeScore}%`;

        progress.appendChild(fill);

        metric.append(header, progress);
        breakdown.appendChild(metric);

    });


    // Disclaimer

    document.getElementById("resumeNote").textContent =
        data.note || "This report is an informational resume review.";


    results.style.display = "block";

    results.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}
