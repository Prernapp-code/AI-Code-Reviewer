
const reviewButton = document.getElementById("reviewButton");
const clearButton = document.getElementById("clearButton");
const copyButton = document.getElementById("copyButton");

const codeInput = document.getElementById("code");
const languageInput = document.getElementById("language");
const result = document.getElementById("result");

const loading = document.getElementById("loading");
const error = document.getElementById("error");


function showError(message) {
    error.textContent = message;
    error.style.display = "block";
}


function escapeHTML(value) {
    return value.replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


async function reviewCode() {
    const code = codeInput.value.trim();
    const language = languageInput.value;

    if (!code) {
        showError("Please enter some code first.");
        return;
    }

    error.style.display = "none";
    loading.style.display = "block";
    result.textContent = "Analyzing your code...";

    reviewButton.disabled = true;
    reviewButton.textContent = "Reviewing...";

    try {
        const response = await fetch("http://127.0.0.1:8000/review", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ code, language })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || data.message || `Backend error: ${response.status}`
            );
        }

        if (!data.review) {
            throw new Error("No review was returned by the backend.");
        }

        result.innerHTML = formatReview(data.review);

    } catch (err) {
        console.error("Review error:", err);
        result.textContent = "Unable to complete the code review.";
        showError(err.message || "Could not connect to the backend.");
    } finally {
        loading.style.display = "none";
        reviewButton.disabled = false;
        reviewButton.textContent = "Review Code";
    }
}


function formatReview(review) {

    // Extract the AI-generated score
    const scoreMatch = review.match(/SCORE:\s*(\d{1,3})/i);

    let scoreCard = "";

    if (scoreMatch) {
        const score = Math.min(100, Math.max(0, Number(scoreMatch[1])));

        scoreCard = `
            <div class="score-card">
                <div class="score-card-top">
                    <div>
                        <h3>Code Quality Score</h3>
                        <p>AI-generated assessment</p>
                    </div>

                    <div class="score-number">
                        ${score}<span>/100</span>
                    </div>
                </div>

                <div class="score-track">
                    <div class="score-fill" style="width: ${score}%"></div>
                </div>
            </div>
        `;
    }

    // Remove the score line from the detailed review
    const reviewWithoutScore = review.replace(/SCORE:\s*\d{1,3}/i, "").trim();

    // Escape HTML to safely display AI-generated content
    let formatted = escapeHTML(reviewWithoutScore);

    // Format code blocks before converting line breaks
    const codeBlocks = [];

    formatted = formatted.replace(
        /```(?:[a-zA-Z0-9_+-]+)?\s*([\s\S]*?)```/g,
        (match, code) => {
            const placeholder = `CODEBLOCK${codeBlocks.length}END`;
            codeBlocks.push(`<pre><code>${code.trim()}</code></pre>`);
            return placeholder;
        }
    );

    // Format headings
    formatted = formatted.replace(
        /^###\s*(.*?)$/gm,
        "<h3>$1</h3>"
    );

    // Format bold text
    formatted = formatted.replace(
        /\*\*(.*?)\*\*/g,
        "<strong>$1</strong>"
    );

    // Format inline code
    formatted = formatted.replace(
        /`([^`]+)`/g,
        "<code>$1</code>"
    );

    // Format bullet points
    formatted = formatted.replace(
        /^\s*[-*]\s+(.*)$/gm,
        "<li>$1</li>"
    );

    // Add line breaks
    formatted = formatted.replace(/\n/g, "<br>");

    // Restore code blocks
    codeBlocks.forEach((block, index) => {
        formatted = formatted.replace(
            `CODEBLOCK${index}END`,
            block
        );
    });

    return `
        ${scoreCard}
        <div class="review-section">
            ${formatted}
        </div>
    `;
}


function clearCode() {
    codeInput.value = "";

    result.innerHTML = `
        <div class="welcome">
            <div style="font-size: 40px;">💻</div>
            <p>Enter your code above and click <strong>Review Code</strong>.</p>
            <p>Your AI-powered code analysis will appear here.</p>
        </div>
    `;

    error.style.display = "none";
}


async function copyReview() {
    const review = result.innerText.trim();

    if (!review) {
        alert("There is no review to copy.");
        return;
    }

    try {
        await navigator.clipboard.writeText(review);
        alert("Review copied successfully!");
    } catch (err) {
        console.error("Copy error:", err);
        alert("Unable to copy the review.");
    }
}


reviewButton.addEventListener("click", reviewCode);
clearButton.addEventListener("click", clearCode);
copyButton.addEventListener("click", copyReview);
