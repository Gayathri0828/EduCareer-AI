
document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("admissionForm");
    const questionInput = document.getElementById("admissionQuestion");
    const sendButton = document.getElementById("sendAdmissionBtn");
    const chatMessages = document.getElementById("chatMessages");
    const typingIndicator = document.getElementById("typingIndicator");
    const clearButton = document.getElementById("clearChatBtn");
    const quickQuestions = document.querySelectorAll(".quick-question");

    const API_URL = "/api/admission";

    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function addMessage(message, sender, category = "") {

        const messageElement = document.createElement("div");
        messageElement.className = `message ${sender}`;

        const avatar = document.createElement("div");
        avatar.className = "message-avatar";
        avatar.textContent = sender === "bot" ? "AI" : "YOU";

        const content = document.createElement("div");
        content.className = "message-content";

        if (category && sender === "bot") {
            const categoryElement = document.createElement("div");
            categoryElement.className = "message-category";
            categoryElement.textContent = category;
            content.appendChild(categoryElement);
        }

        const bubble = document.createElement("div");
        bubble.className = "message-bubble";
        bubble.textContent = message;

        content.appendChild(bubble);

        messageElement.append(avatar, content);

        chatMessages.appendChild(messageElement);

        scrollToBottom();
    }

    function showWelcomeMessage() {

        chatMessages.replaceChildren();

        addMessage(
            "Hello! Welcome to EduCareer AI.\n\n" +
            "I can help you understand admission eligibility, " +
            "required documents, application procedures, scholarships, " +
            "fees, entrance examinations and more.\n\n" +
            "How can I assist you today?",
            "bot",
            "Admission Assistant"
        );
    }

    async function askAdmission(question) {

        const cleanQuestion = question.trim();

        if (!cleanQuestion) {
            return;
        }

        if (sendButton.disabled) {
            return;
        }

        addMessage(cleanQuestion, "user");

        questionInput.value = "";
        questionInput.style.height = "45px";

        sendButton.disabled = true;
        sendButton.textContent = "Sending...";

        typingIndicator.style.display = "block";

        try {

            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    question: cleanQuestion
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "Unable to process your question."
                );
            }

            if (!data.success) {
                throw new Error(
                    data.error || "Please try again."
                );
            }

            addMessage(
                data.answer || "No answer available.",
                "bot",
                data.category || "Admission Guidance"
            );

        } catch (error) {

            addMessage(
                error.message || "Something went wrong. Please try again.",
                "bot",
                "System Message"
            );

        } finally {

            typingIndicator.style.display = "none";

            sendButton.disabled = false;
            sendButton.textContent = "Send →";

            questionInput.focus();
        }
    }

    form.addEventListener("submit", event => {

        event.preventDefault();

        askAdmission(questionInput.value);

    });

    quickQuestions.forEach(button => {

        button.addEventListener("click", () => {

            const question = button.dataset.question;

            askAdmission(question);

        });

    });

    clearButton.addEventListener("click", () => {

        showWelcomeMessage();

        questionInput.value = "";

        typingIndicator.style.display = "none";

    });

    questionInput.addEventListener("input", () => {

        questionInput.style.height = "45px";

        questionInput.style.height =
            Math.min(questionInput.scrollHeight, 110) + "px";

    });

    questionInput.addEventListener("keydown", event => {

        if (event.key === "Enter" && !event.shiftKey) {

            event.preventDefault();

            if (!sendButton.disabled) {
                form.requestSubmit();
            }

        }

    });

    showWelcomeMessage();

});
