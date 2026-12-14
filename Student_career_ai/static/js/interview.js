
let interviewQuestions = [];
let currentQuestionIndex = 0;
let completedQuestions = new Set();
let userAnswers = {};
let selectedRole = "";

async function generateInterview() {

    const role = document.getElementById("interviewRole").value;
    const difficulty = document.getElementById("difficulty").value;
    const category = document.getElementById("category").value;
    const limit = document.getElementById("questionLimit").value;

    const errorMessage = document.getElementById("errorMessage");
    const generateBtn = document.getElementById("generateBtn");

    errorMessage.textContent = "";

    generateBtn.disabled = true;
    generateBtn.textContent = "Generating Questions...";

    try {

        const response = await fetch("/api/interview", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                role: role,
                difficulty: difficulty,
                category: category,
                limit: limit
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.error || "Unable to generate interview questions."
            );
        }

        if (!Array.isArray(data.question_items) ||
            data.question_items.length === 0) {

            throw new Error(
                "No questions found for the selected filters. Try another combination."
            );
        }

        interviewQuestions = data.question_items;

        currentQuestionIndex = 0;
        completedQuestions = new Set();
        userAnswers = {};
        selectedRole = data.role || role;

        document.getElementById("practicePanel").style.display = "block";
        document.getElementById("interviewStats").style.display = "grid";

        document.getElementById("selectedRoleTitle").textContent =
            selectedRole + " Interview Practice";

        document.getElementById("topicInformation").textContent =
            data.tip || "Prepare one question at a time.";

        updateStatistics();
        displayQuestion();
        displayQuestionList();

        document.getElementById("practicePanel").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {

        errorMessage.textContent = error.message;

    } finally {

        generateBtn.disabled = false;
        generateBtn.textContent = "Generate Interview Questions →";

    }
}


// DISPLAY CURRENT QUESTION

function displayQuestion() {

    if (interviewQuestions.length === 0) {
        return;
    }

    const question = interviewQuestions[currentQuestionIndex];

    document.getElementById("questionNumber").textContent =
        "QUESTION " + (currentQuestionIndex + 1);

    document.getElementById("questionText").textContent =
        question.question;

    document.getElementById("questionTopic").textContent =
        "Topic: " + question.topic;

    document.getElementById("difficultyTag").textContent =
        question.difficulty;

    document.getElementById("categoryTag").textContent =
        question.category;

    document.getElementById("answerGuidance").textContent =
        question.guidance;

    document.getElementById("progressText").textContent =
        "Question " + (currentQuestionIndex + 1) +
        " of " + interviewQuestions.length;

    const answerInput = document.getElementById("answerInput");

    answerInput.value =
        userAnswers[currentQuestionIndex] || "";

    document.getElementById("previousBtn").disabled =
        currentQuestionIndex === 0;

    document.getElementById("nextBtn").disabled =
        currentQuestionIndex === interviewQuestions.length - 1;

    updateCompletionButton();
    updateProgress();
    updateQuestionList();
    updateStatistics();

    document.getElementById("answerStatus").textContent =
        userAnswers[currentQuestionIndex]
            ? "Your previous answer has been restored."
            : "Your answer will be available while this session remains open.";

    document.getElementById("completionMessage").style.display =
        completedQuestions.size === interviewQuestions.length
            ? "block"
            : "none";
}


// SAVE USER ANSWER

document.getElementById("answerInput").addEventListener(
    "input",
    function () {

        userAnswers[currentQuestionIndex] = this.value;

        document.getElementById("answerStatus").textContent =
            "Answer saved for this practice session.";

    }
);


// PREVIOUS QUESTION

function previousQuestion() {

    if (currentQuestionIndex > 0) {

        currentQuestionIndex--;

        displayQuestion();
    }
}


// NEXT QUESTION

function nextQuestion() {

    if (currentQuestionIndex < interviewQuestions.length - 1) {

        currentQuestionIndex++;

        displayQuestion();
    }
}


// MARK QUESTION COMPLETED

function toggleComplete() {

    if (completedQuestions.has(currentQuestionIndex)) {

        completedQuestions.delete(currentQuestionIndex);

    } else {

        completedQuestions.add(currentQuestionIndex);

    }

    updateCompletionButton();
    updateStatistics();
    updateProgress();
    updateQuestionList();

    const completionMessage =
        document.getElementById("completionMessage");

    if (completedQuestions.size === interviewQuestions.length) {

        completionMessage.style.display = "block";

        document.getElementById("completionSummary").textContent =
            "You completed all " +
            interviewQuestions.length +
            " questions for " + selectedRole + ".";

    } else {

        completionMessage.style.display = "none";

    }
}


// UPDATE COMPLETION BUTTON

function updateCompletionButton() {

    const button =
        document.getElementById("markCompleteBtn");

    if (completedQuestions.has(currentQuestionIndex)) {

        button.textContent = "Mark as Incomplete";

    } else {

        button.textContent = "Mark as Completed";

    }
}


// UPDATE STATISTICS

function updateStatistics() {

    const total = interviewQuestions.length;
    const completed = completedQuestions.size;
    const remaining = total - completed;

    document.getElementById("totalQuestions").textContent = total;

    document.getElementById("completedQuestions").textContent =
        completed;

    document.getElementById("remainingQuestions").textContent =
        remaining;
}


// UPDATE PROGRESS BAR

function updateProgress() {

    const total = interviewQuestions.length;

    if (total === 0) {
        return;
    }

    const percentage =
        (completedQuestions.size / total) * 100;

    document.getElementById("progressFill").style.width =
        percentage + "%";
}


// DISPLAY ALL QUESTIONS GROUPED BY TOPIC

function displayQuestionList() {

    const questionList =
        document.getElementById("questionList");

    questionList.innerHTML = "";

    const groupedQuestions = {};

    interviewQuestions.forEach((item, index) => {

        if (!groupedQuestions[item.topic]) {

            groupedQuestions[item.topic] = [];

        }

        groupedQuestions[item.topic].push({
            ...item,
            index: index
        });

    });

    Object.keys(groupedQuestions).forEach(topic => {

        const heading = document.createElement("h4");

        heading.className = "topic-heading";
        heading.textContent = topic;

        questionList.appendChild(heading);

        groupedQuestions[topic].forEach(item => {

            const questionElement =
                document.createElement("div");

            questionElement.className = "question-list-item";

            if (completedQuestions.has(item.index)) {
                questionElement.classList.add("completed");
            }

            const questionText =
                document.createElement("span");

            questionText.textContent =
                (item.index + 1) + ". " + item.question;

            const details = document.createElement("small");

            details.textContent =
                item.difficulty + " | " + item.category +
                (completedQuestions.has(item.index)
                    ? " | Completed"
                    : " | Pending");

            questionElement.appendChild(questionText);
            questionElement.appendChild(details);

            questionElement.addEventListener("click", function () {

                saveCurrentAnswer();

                currentQuestionIndex = item.index;

                displayQuestion();

            });

            questionList.appendChild(questionElement);

        });

    });

}


// UPDATE QUESTION LIST STATUS

function updateQuestionList() {

    const items = document.querySelectorAll(
        ".question-list-item"
    );

    items.forEach((element, index) => {

        const details = element.querySelector("small");

        if (completedQuestions.has(index)) {

            element.classList.add("completed");

            details.textContent =
                interviewQuestions[index].difficulty +
                " | " +
                interviewQuestions[index].category +
                " | Completed";

        } else {

            element.classList.remove("completed");

            details.textContent =
                interviewQuestions[index].difficulty +
                " | " +
                interviewQuestions[index].category +
                " | Pending";

        }

    });

}


// SAVE CURRENT ANSWER

function saveCurrentAnswer() {

    const answerInput =
        document.getElementById("answerInput");

    userAnswers[currentQuestionIndex] =
        answerInput.value;

}


// RESET PRACTICE

function resetInterview() {

    if (!confirm(
        "Are you sure you want to reset your current practice session?"
    )) {
        return;
    }

    currentQuestionIndex = 0;

    completedQuestions.clear();

    userAnswers = {};

    displayQuestion();
    displayQuestionList();

    updateStatistics();
    updateProgress();

    document.getElementById("completionMessage").style.display =
        "none";
}
