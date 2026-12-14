
document.addEventListener("DOMContentLoaded", () => {

    const API_URL = "/api/students";

    const studentForm = document.getElementById("studentForm");
    const editStudentForm = document.getElementById("editStudentForm");
    const tableBody = document.getElementById("studentTableBody");
    const searchInput = document.getElementById("studentSearch");
    const departmentFilter = document.getElementById("departmentFilter");
    const yearFilter = document.getElementById("yearFilter");
    const messageBox = document.getElementById("studentMessage");
    const editModal = document.getElementById("editModal");

    let students = [];

    function showMessage(message, type = "success") {
        messageBox.textContent = message;
        messageBox.className = `student-message ${type}`;

        setTimeout(() => {
            messageBox.className = "student-message";
        }, 4000);
    }

    async function apiRequest(url, options = {}) {
        const response = await fetch(url, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...(options.headers || {})
            }
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong.");
        }

        return data;
    }

    function getAcademicStatus(student) {
        const marks = Number(student.marks || 0);
        const attendance = Number(student.attendance || 0);

        if (marks < 50 || attendance < 65) {
            return {
                label: "Needs Support",
                className: "status-risk"
            };
        }

        if (marks < 70 || attendance < 75) {
            return {
                label: "Needs Attention",
                className: "status-attention"
            };
        }

        return {
            label: "Good Standing",
            className: "status-good"
        };
    }

    function createCell(text, className = "") {
        const td = document.createElement("td");
        td.textContent = text;
        if (className) td.className = className;
        return td;
    }

    function renderStudents() {
        const search = searchInput.value.trim().toLowerCase();
        const department = departmentFilter.value;
        const year = yearFilter.value;

        const filtered = students.filter(student => {
            const matchesSearch =
                String(student.name || "").toLowerCase().includes(search) ||
                String(student.email || "").toLowerCase().includes(search);

            const matchesDepartment =
                !department || student.department === department;

            const matchesYear =
                !year || student.year === year;

            return matchesSearch && matchesDepartment && matchesYear;
        });

        tableBody.replaceChildren();

        if (filtered.length === 0) {
            const row = document.createElement("tr");
            const cell = createCell("No student records found.", "empty-state");
            cell.colSpan = 7;
            row.appendChild(cell);
            tableBody.appendChild(row);
        } else {
            filtered.forEach(student => {
                const row = document.createElement("tr");

                const studentCell = document.createElement("td");
                const name = document.createElement("div");
                name.className = "student-name";
                name.textContent = student.name || "Unknown";

                const email = document.createElement("div");
                email.className = "student-email";
                email.textContent = student.email || "No email provided";

                studentCell.append(name, email);

                const status = getAcademicStatus(student);

                const statusCell = document.createElement("td");
                const pill = document.createElement("span");
                pill.className = `status-pill ${status.className}`;
                pill.textContent = status.label;
                statusCell.appendChild(pill);

                const actions = document.createElement("td");

                const editButton = document.createElement("button");
                editButton.type = "button";
                editButton.className = "student-action edit-action";
                editButton.textContent = "Edit";
                editButton.addEventListener("click", () => {
                    openEditModal(student.id);
                });

                const deleteButton = document.createElement("button");
                deleteButton.type = "button";
                deleteButton.className = "student-action delete-action";
                deleteButton.textContent = "Delete";
                deleteButton.addEventListener("click", () => {
                    deleteStudent(student.id);
                });

                actions.append(editButton, deleteButton);

                row.append(
                    studentCell,
                    createCell(student.department || "-"),
                    createCell(student.year || "-"),
                    createCell(`${Number(student.marks || 0).toFixed(1)}%`),
                    createCell(`${Number(student.attendance || 0).toFixed(1)}%`),
                    statusCell,
                    actions
                );

                tableBody.appendChild(row);
            });
        }

        document.getElementById("studentCount").textContent =
            `Showing ${filtered.length} of ${students.length} students`;
    }

    function updateStatistics() {
        const total = students.length;

        const average = total
            ? students.reduce((sum, s) => sum + Number(s.marks || 0), 0) / total
            : 0;

        const departments = new Set(
            students
                .map(s => String(s.department || "").trim())
                .filter(Boolean)
        );

        const attention = students.filter(student =>
            getAcademicStatus(student).label !== "Good Standing"
        ).length;

        document.getElementById("totalStudents").textContent = total;
        document.getElementById("averageMarks").textContent =
            `${average.toFixed(1)}%`;
        document.getElementById("totalDepartments").textContent =
            departments.size;
        document.getElementById("attentionStudents").textContent =
            attention;
    }

    function updateDepartmentFilter() {
        const selected = departmentFilter.value;

        const departments = [...new Set(
            students
                .map(s => String(s.department || "").trim())
                .filter(Boolean)
        )].sort();

        departmentFilter.replaceChildren();

        const allOption = document.createElement("option");
        allOption.value = "";
        allOption.textContent = "All Departments";
        departmentFilter.appendChild(allOption);

        departments.forEach(department => {
            const option = document.createElement("option");
            option.value = department;
            option.textContent = department;
            departmentFilter.appendChild(option);
        });

        departmentFilter.value = departments.includes(selected) ? selected : "";
    }

    async function loadStudents() {
        try {
            const data = await apiRequest(API_URL);
            students = Array.isArray(data.students) ? data.students : [];

            updateStatistics();
            updateDepartmentFilter();
            renderStudents();

        } catch (error) {
            tableBody.replaceChildren();

            const row = document.createElement("tr");
            const cell = createCell(error.message, "empty-state");
            cell.colSpan = 7;
            row.appendChild(cell);
            tableBody.appendChild(row);
        }
    }

    studentForm.addEventListener("submit", async event => {
        event.preventDefault();

        const student = {
            name: document.getElementById("studentName").value.trim(),
            email: document.getElementById("studentEmail").value.trim(),
            department: document.getElementById("studentDepartment").value.trim(),
            year: document.getElementById("studentYear").value,
            marks: document.getElementById("studentMarks").value,
            attendance: document.getElementById("studentAttendance").value,
            skills: document.getElementById("studentSkills").value.trim(),
            interests: document.getElementById("studentInterests").value.trim()
        };

        const button = document.getElementById("addStudentBtn");
        button.disabled = true;
        button.textContent = "Adding...";

        try {
            await apiRequest(API_URL, {
                method: "POST",
                body: JSON.stringify(student)
            });

            studentForm.reset();
            showMessage("Student added successfully!");
            await loadStudents();

        } catch (error) {
            showMessage(error.message, "error");

        } finally {
            button.disabled = false;
            button.textContent = "Add Student";
        }
    });

    function openEditModal(studentId) {
        const student = students.find(s => Number(s.id) === Number(studentId));

        if (!student) return;

        document.getElementById("editStudentId").value = student.id;
        document.getElementById("editName").value = student.name || "";
        document.getElementById("editEmail").value = student.email || "";
        document.getElementById("editDepartment").value = student.department || "";
        document.getElementById("editYear").value = student.year || "1st Year";
        document.getElementById("editMarks").value = student.marks ?? 0;
        document.getElementById("editAttendance").value = student.attendance ?? 0;
        document.getElementById("editSkills").value = student.skills || "";
        document.getElementById("editInterests").value = student.interests || "";

        editModal.classList.add("active");
    }

    function closeEditModal() {
        editModal.classList.remove("active");
    }

    document.getElementById("closeEditModal")
        .addEventListener("click", closeEditModal);

    document.getElementById("cancelEdit")
        .addEventListener("click", closeEditModal);

    editModal.addEventListener("click", event => {
        if (event.target === editModal) {
            closeEditModal();
        }
    });

    editStudentForm.addEventListener("submit", async event => {
        event.preventDefault();

        const id = document.getElementById("editStudentId").value;

        const updatedStudent = {
            name: document.getElementById("editName").value.trim(),
            email: document.getElementById("editEmail").value.trim(),
            department: document.getElementById("editDepartment").value.trim(),
            year: document.getElementById("editYear").value,
            marks: document.getElementById("editMarks").value,
            attendance: document.getElementById("editAttendance").value,
            skills: document.getElementById("editSkills").value.trim(),
            interests: document.getElementById("editInterests").value.trim()
        };

        const button = document.getElementById("saveStudentBtn");
        button.disabled = true;
        button.textContent = "Saving...";

        try {
            await apiRequest(`${API_URL}/${id}`, {
                method: "PUT",
                body: JSON.stringify(updatedStudent)
            });

            closeEditModal();
            showMessage("Student details updated successfully!");
            await loadStudents();

        } catch (error) {
            showMessage(error.message, "error");

        } finally {
            button.disabled = false;
            button.textContent = "Save Changes";
        }
    });

    async function deleteStudent(studentId) {
        const student = students.find(s => Number(s.id) === Number(studentId));

        if (!student) return;

        const confirmed = window.confirm(
            `Are you sure you want to delete ${student.name}?`
        );

        if (!confirmed) return;

        try {
            await apiRequest(`${API_URL}/${studentId}`, {
                method: "DELETE"
            });

            showMessage("Student deleted successfully!");
            await loadStudents();

        } catch (error) {
            showMessage(error.message, "error");
        }
    }

    searchInput.addEventListener("input", renderStudents);
    departmentFilter.addEventListener("change", renderStudents);
    yearFilter.addEventListener("change", renderStudents);

    loadStudents();

});
