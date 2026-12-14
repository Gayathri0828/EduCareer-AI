
document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("learningForm");
    const careerSelect = document.getElementById("learningCareer");

    const loading = document.getElementById("learningLoading");
    const error = document.getElementById("learningError");
    const results = document.getElementById("learningResults");
    const submitButton = document.getElementById("learningSubmit");

    let totalTopics = 0;
    let completedTopics = 0;

    function showError(message) {
        error.textContent = message;
        error.style.display = "block";
    }

    function setLoading(active) {
        loading.style.display = active ? "block" : "none";
        submitButton.disabled = active;
        submitButton.textContent = active
            ? "Generating..."
            : "Generate Learning Path →";
    }

    function createElement(tag, className, text) {
        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== undefined) {
            element.textContent = text;
        }

        return element;
    }

    function updateProgress() {

        const percentage = totalTopics
            ? Math.round((completedTopics / totalTopics) * 100)
            : 0;

        document.getElementById("learningCompleted").textContent =
            completedTopics;

        document.getElementById("learningProgressText").textContent =
            `${percentage}% Completed`;

        document.getElementById("learningProgressFill").style.width =
            `${percentage}%`;
    }

    function renderLevels(levels) {

        const container = document.getElementById("learningLevels");
        container.replaceChildren();

        totalTopics = 0;
        completedTopics = 0;

        Object.entries(levels).forEach(([levelName, levelData]) => {

            const section = createElement("section", "learning-level");

            const heading = createElement("h3", "", levelName);

            const meta = createElement(
                "p",
                "learning-level-meta",
                `${levelData.duration} | ${levelData.estimated_hours} estimated learning hours`
            );

            section.append(heading, meta);

            levelData.weekly_plan.forEach(item => {

                totalTopics++;

                const row = createElement("div", "learning-topic");

                const checkbox = document.createElement("input");
                checkbox.type = "checkbox";
                checkbox.id = `learning-topic-${totalTopics}`;

                const label = document.createElement("label");
                label.htmlFor = checkbox.id;

                const title = createElement(
                    "strong",
                    "",
                    `Week ${item.week}: ${item.topic}`
                );

                const task = createElement("small", "", item.task);

                const hours = createElement(
                    "small",
                    "",
                    `Estimated practice time: ${item.estimated_hours} hours`
                );

                label.append(title, task, hours);

                checkbox.addEventListener("change", () => {

                    if (checkbox.checked) {
                        completedTopics++;
                    } else {
                        completedTopics--;
                    }

                    updateProgress();
                });

                row.append(checkbox, label);
                section.appendChild(row);
            });

            container.appendChild(section);
        });

        updateProgress();
    }

    function renderProjects(projects) {

        const container = document.getElementById("learningProjects");
        container.replaceChildren();

        projects.forEach(project => {

            const card = createElement("div", "learning-project");

            const title = createElement("strong", "", project.split(":")[0]);

            const description = createElement(
                "span",
                "",
                project.includes(":")
                    ? project.split(":").slice(1).join(":").trim()
                    : project
            );

            card.append(title, description);
            container.appendChild(card);
        });
    }

    function displayResults(data) {

        document.getElementById("learningResultTitle").textContent =
            `${data.career} Learning Roadmap`;

        document.getElementById("learningMessage").textContent =
            data.message || "Follow this roadmap and practise consistently.";

        document.getElementById("learningDuration").textContent =
            data.duration || "12 Weeks";

        const levels = data.levels || {};

        const topicCount = Object.values(levels).reduce(
            (sum, level) => sum + (level.topics || []).length,
            0
        );

        document.getElementById("learningTotalTopics").textContent =
            topicCount;

        renderLevels(levels);
        renderProjects(data.projects || []);

        document.getElementById("learningDisclaimer").textContent =
            data.disclaimer || "This is a suggested learning roadmap.";

        results.style.display = "block";

        results.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    form.addEventListener("submit", async event => {

        event.preventDefault();

        error.style.display = "none";
        results.style.display = "none";

        setLoading(true);

        try {

            const response = await fetch("/api/learning", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    career: careerSelect.value
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to generate learning path.");
            }

            displayResults(data);

        } catch (err) {

            showError(
                err.message || "Something went wrong. Please try again."
            );

        } finally {

            setLoading(false);

        }
    });

    document.getElementById("learningReset").addEventListener("click", () => {

        document.querySelectorAll("#learningLevels input[type='checkbox']")
            .forEach(checkbox => {
                checkbox.checked = false;
            });

        completedTopics = 0;
        updateProgress();

    });

});
