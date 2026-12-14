
document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("performanceForm");

    const studentSelect = document.getElementById("performanceStudent");

    const existingSection = document.getElementById("existingStudentSection");

    const manualSection = document.getElementById("manualStudentSection");

    const existingBtn = document.getElementById("existingStudentBtn");

    const manualBtn = document.getElementById("manualStudentBtn");

    const subjectContainer = document.getElementById("subjectContainer");

    const addSubjectBtn = document.getElementById("addSubjectBtn");

    const loading = document.getElementById("performanceLoading");

    const errorBox = document.getElementById("performanceError");

    const resultBox = document.getElementById("performanceResult");


    // =====================================
    // STUDENT MODE
    // =====================================

    let studentMode = "existing";


    existingBtn.addEventListener("click", () => {

        studentMode = "existing";

        existingSection.style.display = "block";

        manualSection.style.display = "none";

        existingBtn.classList.add("active");

        manualBtn.classList.remove("active");

    });


    manualBtn.addEventListener("click", () => {

        studentMode = "manual";

        existingSection.style.display = "none";

        manualSection.style.display = "block";

        manualBtn.classList.add("active");

        existingBtn.classList.remove("active");

    });


    // =====================================
    // LOAD REGISTERED STUDENTS
    // =====================================

    async function loadStudents() {

        try {

            const response = await fetch("/api/students");

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to load students.");
            }

            studentSelect.innerHTML = "";

            const defaultOption = document.createElement("option");

            defaultOption.value = "";

            defaultOption.textContent = "Select a student";

            studentSelect.appendChild(defaultOption);


            data.students.forEach(student => {

                const option = document.createElement("option");

                option.value = student.id;

                option.textContent =
                    `${student.name} - ${student.department || "Department not specified"}`;

                studentSelect.appendChild(option);

            });

        } catch (error) {

            studentSelect.innerHTML = "";

            const option = document.createElement("option");

            option.value = "";

            option.textContent = "Could not load students";

            studentSelect.appendChild(option);

            showError(error.message);

        }

    }


    // =====================================
    // ADD SUBJECT ROW
    // =====================================

    function createSubjectRow() {

        const row = document.createElement("div");

        row.className = "subject-row";


        const nameInput = document.createElement("input");

        nameInput.type = "text";

        nameInput.className = "subject-name";

        nameInput.placeholder = "Subject name";

        nameInput.maxLength = 80;


        const marksInput = document.createElement("input");

        marksInput.type = "number";

        marksInput.className = "subject-marks";

        marksInput.placeholder = "Marks (%)";

        marksInput.min = "0";

        marksInput.max = "100";

        marksInput.step = "0.01";


        const removeButton = document.createElement("button");

        removeButton.type = "button";

        removeButton.className = "remove-subject";

        removeButton.textContent = "×";

        removeButton.setAttribute("aria-label", "Remove subject");


        removeButton.addEventListener("click", () => {

            row.remove();

            updateRemoveButtons();

        });


        row.appendChild(nameInput);

        row.appendChild(marksInput);

        row.appendChild(removeButton);

        return row;

    }


    function updateRemoveButtons() {

        const rows = subjectContainer.querySelectorAll(".subject-row");

        rows.forEach(row => {

            const button = row.querySelector(".remove-subject");

            button.disabled = rows.length === 1;

            button.style.opacity = rows.length === 1 ? "0.4" : "1";

        });

    }


    addSubjectBtn.addEventListener("click", () => {

        subjectContainer.appendChild(createSubjectRow());

        updateRemoveButtons();

    });


    // =====================================
    // COLLECT SUBJECT DETAILS
    // =====================================

    function collectSubjects() {

        const rows = subjectContainer.querySelectorAll(".subject-row");

        const subjects = [];

        const names = new Set();


        for (const row of rows) {

            const name = row.querySelector(".subject-name").value.trim();

            const marksValue = row.querySelector(".subject-marks").value;


            if (!name && !marksValue) {
                continue;
            }

            if (!name || marksValue === "") {

                throw new Error(
                    "Enter both subject name and marks."
                );

            }

            const marks = Number(marksValue);

            if (!Number.isFinite(marks) || marks < 0 || marks > 100) {

                throw new Error(
                    `Marks for ${name} must be between 0 and 100.`
                );

            }

            const normalizedName = name.toLowerCase();

            if (names.has(normalizedName)) {

                throw new Error(
                    `Subject ${name} has been entered more than once.`
                );

            }

            names.add(normalizedName);

            subjects.push({
                name: name,
                marks: marks
            });

        }

        return subjects;

    }


    // =====================================
    // ERROR AND LOADING
    // =====================================

    function showError(message) {

        errorBox.textContent = message;

        errorBox.style.display = "block";

    }


    function clearError() {

        errorBox.textContent = "";

        errorBox.style.display = "none";

    }


    function setLoading(active) {

        loading.style.display = active ? "block" : "none";

        document.getElementById("analyzePerformanceBtn").disabled = active;

    }


    // =====================================
    // SAFE ELEMENT HELPERS
    // =====================================

    function setText(id, value) {

        const element = document.getElementById(id);

        if (element) {

            element.textContent =
                value === null || value === undefined || value === ""
                    ? "N/A"
                    : value;

        }

    }


    function addListItems(id, items, emptyMessage) {

        const list = document.getElementById(id);

        list.replaceChildren();

        const values = Array.isArray(items) ? items : [];

        if (values.length === 0) {

            const li = document.createElement("li");

            li.textContent = emptyMessage;

            list.appendChild(li);

            return;

        }

        values.forEach(item => {

            const li = document.createElement("li");

            li.textContent = item;

            list.appendChild(li);

        });

    }


    // =====================================
    // DISPLAY SUBJECT ANALYSIS
    // =====================================

    function displaySubjects(subjects) {

        const container = document.getElementById(
            "subjectAnalysisResult"
        );

        container.replaceChildren();

        if (!subjects || subjects.length === 0) {

            const message = document.createElement("p");

            message.textContent =
                "No subject-wise information was provided.";

            container.appendChild(message);

            return;

        }


        subjects.forEach(subject => {

            const row = document.createElement("div");

            row.className = "subject-result-row";


            const header = document.createElement("div");

            header.className = "subject-result-header";


            const name = document.createElement("strong");

            name.textContent = subject.name;


            const marks = document.createElement("span");

            marks.textContent = `${subject.marks}%`;


            header.appendChild(name);

            header.appendChild(marks);


            const progress = document.createElement("div");

            progress.className = "subject-progress";


            const fill = document.createElement("div");

            fill.className = "subject-progress-fill";

            fill.style.width =
                `${Math.max(0, Math.min(100, Number(subject.marks)))}%`;


            progress.appendChild(fill);


            const status = document.createElement("p");

            status.textContent = subject.status;

            status.style.fontSize = "10px";

            status.style.marginTop = "6px";

            status.style.color = "#85899e";


            row.appendChild(header);

            row.appendChild(progress);

            row.appendChild(status);

            container.appendChild(row);

        });

    }


    // =====================================
    // DISPLAY PERFORMANCE HISTORY
    // =====================================

    function displayHistory(history) {

        const tbody = document.getElementById(
            "performanceHistoryBody"
        );

        tbody.replaceChildren();


        if (!history || history.length === 0) {

            const row = document.createElement("tr");

            const cell = document.createElement("td");

            cell.colSpan = 5;

            cell.textContent = "No previous assessments available.";

            row.appendChild(cell);

            tbody.appendChild(row);

            return;

        }


        history.forEach(record => {

            const row = document.createElement("tr");

            const values = [

                record.created_at,

                `${record.marks}%`,

                `${record.attendance}%`,

                `${record.score}%`,

                record.level

            ];


            values.forEach(value => {

                const cell = document.createElement("td");

                cell.textContent = value ?? "N/A";

                row.appendChild(cell);

            });


            tbody.appendChild(row);

        });

    }


    // =====================================
    // DISPLAY COMPLETE REPORT
    // =====================================

    function displayReport(data) {

        resultBox.style.display = "block";

        setText(
            "reportStudentName",
            `Student: ${data.student_name}`
        );

        setText(
            "performanceScore",
            `${data.score}%`
        );

        setText("performanceLevel", data.level);

        setText(
            "performanceSuggestion",
            data.suggestion
        );


        const support = document.getElementById(
            "performanceSupportStatus"
        );

        support.textContent = data.support_status || "N/A";

        support.className = "performance-badge";


        if (data.support_status === "Needs Academic Attention") {

            support.classList.add("danger");

        } else if (data.support_status === "Monitor Progress") {

            support.classList.add("warning");

        }


        setText("resultMarks", `${data.score !== undefined ? document.getElementById("performanceMarks").value : 0}%`);

        setText(
            "resultAttendance",
            `${document.getElementById("performanceAttendance").value}%`
        );


        setText(
            "resultSubjectAverage",
            data.subject_average === null
                ? "N/A"
                : `${data.subject_average}%`
        );


        // Trend
        const trendElement = document.getElementById(
            "performanceTrend"
        );

        trendElement.replaceChildren();


        const trendText = document.createElement("span");

        trendText.textContent = data.trend || "First Assessment";

        if (data.trend === "Improving") {

            trendText.className = "trend-positive";

        } else if (data.trend === "Declining") {

            trendText.className = "trend-negative";

        } else {

            trendText.className = "trend-neutral";

        }

        trendElement.appendChild(trendText);


        if (data.score_change !== null && data.score_change !== undefined) {

            const change = document.createElement("span");

            const sign = data.score_change > 0 ? "+" : "";

            change.textContent =
                ` (${sign}${data.score_change} points compared with the previous assessment)`;

            trendElement.appendChild(change);

        } else {

            const first = document.createElement("span");

            first.textContent = " - No earlier assessment to compare.";

            trendElement.appendChild(first);

        }


        // Strongest and weakest subjects
        setText(
            "strongestSubject",
            data.strongest_subject
                ? `${data.strongest_subject.name} (${data.strongest_subject.marks}%)`
                : "N/A"
        );

        setText(
            "weakestSubject",
            data.weakest_subject
                ? `${data.weakest_subject.name} (${data.weakest_subject.marks}%)`
                : "N/A"
        );


        // Subject analysis
        displaySubjects(data.subject_analysis);


        // Strengths and suggestions
        addListItems(
            "performanceStrengths",
            data.strengths,
            "Continue building positive academic habits."
        );

        addListItems(
            "performanceImprovements",
            data.improvements,
            "Continue practising consistently."
        );


        // Academic risk alerts
        addListItems(
            "performanceRiskReasons",
            data.risk_reasons,
            "No immediate academic support alerts identified."
        );


        // History
        displayHistory(data.history);


        // Disclaimer
        setText(
            "performanceDisclaimer",
            data.message
        );


        resultBox.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    }


    // =====================================
    // SUBMIT PERFORMANCE ASSESSMENT
    // =====================================

    form.addEventListener("submit", async event => {

        event.preventDefault();

        clearError();

        resultBox.style.display = "none";


        try {

            const marks = Number(
                document.getElementById("performanceMarks").value
            );

            const attendance = Number(
                document.getElementById("performanceAttendance").value
            );


            if (
                !Number.isFinite(marks) ||
                !Number.isFinite(attendance) ||
                marks < 0 ||
                marks > 100 ||
                attendance < 0 ||
                attendance > 100
            ) {

                throw new Error(
                    "Marks and attendance must be between 0 and 100."
                );

            }


            const subjects = collectSubjects();

            const payload = {
                marks: marks,
                attendance: attendance,
                subjects: subjects
            };


            if (studentMode === "existing") {

                if (!studentSelect.value) {

                    throw new Error(
                        "Please select a registered student."
                    );

                }

                payload.student_id = studentSelect.value;

            } else {

                const name = document.getElementById(
                    "performanceName"
                ).value.trim();

                if (!name) {

                    throw new Error(
                        "Please enter the student's name."
                    );

                }

                payload.student_name = name;

            }


            setLoading(true);


            const response = await fetch("/api/performance", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(payload)

            });


            const data = await response.json();


            if (!response.ok) {

                throw new Error(
                    data.error || "Performance analysis failed."
                );

            }


            displayReport(data);

        } catch (error) {

            showError(error.message);

        } finally {

            setLoading(false);

        }

    });


    // =====================================
    // INITIALIZATION
    // =====================================

    loadStudents();

    updateRemoveButtons();

});
