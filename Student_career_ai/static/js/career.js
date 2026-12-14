
document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("careerForm");
    const skillsInput = document.getElementById("careerSkills");
    const interestsInput = document.getElementById("careerInterests");

    const loading = document.getElementById("careerLoading");
    const error = document.getElementById("careerError");
    const results = document.getElementById("careerResults");
    const submitButton = document.getElementById("careerSubmitBtn");

    function showError(message) {
        error.textContent = message;
        error.style.display = "block";
    }

    function hideError() {
        error.textContent = "";
        error.style.display = "none";
    }

    function setLoading(active) {
        loading.style.display = active ? "block" : "none";
        submitButton.disabled = active;
        submitButton.textContent = active
            ? "Analyzing..."
            : "Find My Career Matches →";
    }

    function createList(items, emptyMessage) {
        const ul = document.createElement("ul");

        if (!Array.isArray(items) || items.length === 0) {
            const li = document.createElement("li");
            li.textContent = emptyMessage;
            ul.appendChild(li);
            return ul;
        }

        items.forEach(item => {
            const li = document.createElement("li");
            li.textContent = String(item);
            ul.appendChild(li);
        });

        return ul;
    }

    function createCareerCard(item, index) {

        const card = document.createElement("article");
        card.className = "career-card";

        const header = document.createElement("div");
        header.className = "career-card-header";

        const titleArea = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = `${index + 1}. ${item.career}`;

        const category = document.createElement("div");
        category.className = "career-category";
        category.textContent = item.category;

        titleArea.append(title, category);

        const score = document.createElement("div");
        score.className = "career-score";
        score.textContent = `${item.score}%`;

        header.append(titleArea, score);
        card.appendChild(header);

        const progress = document.createElement("div");
        progress.className = "career-progress";

        const fill = document.createElement("div");
        fill.className = "career-progress-fill";
        fill.style.width = `${Math.max(0, Math.min(100, item.score))}%`;

        progress.appendChild(fill);
        card.appendChild(progress);

        const readiness = document.createElement("span");
        readiness.className = "career-readiness";
        readiness.textContent = item.readiness || "Not assessed";

        card.appendChild(readiness);

        const explanation = document.createElement("p");
        explanation.className = "career-explanation";
        explanation.textContent = item.explanation || "";

        card.appendChild(explanation);

        const details = document.createElement("div");
        details.className = "career-detail-grid";

        const matchedBox = document.createElement("div");
        matchedBox.className = "career-detail";

        const matchedTitle = document.createElement("h4");
        matchedTitle.textContent = "Your Matching Skills";

        matchedBox.appendChild(matchedTitle);
        matchedBox.appendChild(
            createList(item.matched_skills, "No direct skill matches yet.")
        );

        const missingBox = document.createElement("div");
        missingBox.className = "career-detail";

        const missingTitle = document.createElement("h4");
        missingTitle.textContent = "Skills to Develop";

        missingBox.appendChild(missingTitle);
        missingBox.appendChild(
            createList(item.missing_skills, "No missing keywords identified.")
        );

        details.append(matchedBox, missingBox);
        card.appendChild(details);

        const roadmap = document.createElement("div");
        roadmap.className = "career-roadmap";

        const roadmapTitle = document.createElement("h4");
        roadmapTitle.textContent = "Personalized Learning Roadmap";

        roadmap.appendChild(roadmapTitle);

        const steps = Array.isArray(item.learning_roadmap)
            ? item.learning_roadmap
            : [];

        steps.forEach(step => {

            const stepRow = document.createElement("div");
            stepRow.className = "roadmap-step";

            const number = document.createElement("span");
            number.className = "roadmap-number";
            number.textContent = step.step;

            const content = document.createElement("div");

            const topic = document.createElement("strong");
            topic.textContent = step.topic;

            const description = document.createElement("p");
            description.textContent = step.description;

            content.append(topic, description);
            stepRow.append(number, content);
            roadmap.appendChild(stepRow);
        });

        card.appendChild(roadmap);

        return card;
    }

    function displayResults(data) {

        const recommendations = data.recommendations || [];

        if (!recommendations.length) {
            showError("No career recommendations were generated.");
            return;
        }

        document.getElementById("careerCount").textContent =
            recommendations.length;

        document.getElementById("careerTopScore").textContent =
            `${recommendations[0].score}%`;

        document.getElementById("careerTopName").textContent =
            recommendations[0].career;

        const cards = document.getElementById("careerCards");
        cards.replaceChildren();

        recommendations.forEach((item, index) => {
            cards.appendChild(createCareerCard(item, index));
        });

        const comparisonBody =
            document.getElementById("careerCompareBody");

        comparisonBody.replaceChildren();

        recommendations.slice(0, 5).forEach(item => {

            const row = document.createElement("tr");

            [
                item.career,
                `${item.score}%`,
                item.readiness || "Not assessed",
                item.match_count ?? 0
            ].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            comparisonBody.appendChild(row);
        });

        results.style.display = "block";

        results.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    form.addEventListener("submit", async event => {

        event.preventDefault();

        hideError();
        results.style.display = "none";

        const skills = skillsInput.value.trim();
        const interests = interestsInput.value.trim();

        if (!skills && !interests) {
            showError("Please enter your skills or interests.");
            return;
        }

        setLoading(true);

        try {

            const response = await fetch("/api/career", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    skills,
                    interests
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to generate recommendations.");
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

});
