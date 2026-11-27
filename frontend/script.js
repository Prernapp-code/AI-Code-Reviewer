
const reviewButton = document.getElementById("reviewButton");
const clearButton = document.getElementById("clearButton");
const copyButton = document.getElementById("copyButton");

const clearHistoryButton = document.getElementById("clearHistoryButton");
const historyList = document.getElementById("historyList");

const codeInput = document.getElementById("code");
const languageInput = document.getElementById("language");
const result = document.getElementById("result");

const loading = document.getElementById("loading");
const error = document.getElementById("error");

const HISTORY_KEY = "aiCodeReviewerHistory";
const MAX_HISTORY = 20;


// Show error messages
function showError(message) {
    error.textContent = message;
    error.style.display = "block";
}


// Escape HTML for safe display
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


// Get saved history
function getHistory() {
    try {
        const saved = localStorage.getItem(HISTORY_KEY);
        const history = saved ? JSON.parse(saved) : [];

        return Array.isArray(history) ? history : [];

    } catch (err) {
        console.error("History loading error:", err);
        return [];
    }
}


// Save history
function saveHistory(history) {
    try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
        return true;

    } catch (err) {
        console.error("History saving error:", err);
        showError("Unable to save review history. Browser storage may be full or unavailable.");
        return false;
    }
}


// Extract score from AI review
function extractScore(review) {
    const match = review.match(/SCORE:\s*(\d{1,3})/i);

    if (!match) {
        return null;
    }

    return Math.min(100, Math.max(0, Number(match[1])));
}


// Save a completed review
function addToHistory(code, language, review) {

    const history = getHistory();

    const newReview = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        code: code,
        language: language,
        review: review,
        score: extractScore(review),
        createdAt: new Date().toISOString()
    };

    history.unshift(newReview);

    // Keep only the latest 20 reviews
    const updatedHistory = history.slice(0, MAX_HISTORY);

    if (saveHistory(updatedHistory)) {
        renderHistory();
    }
}


// Display review history
function renderHistory() {

    const history = getHistory();

    if (history.length === 0) {
        historyList.innerHTML = `
            <div class="welcome">
                <h3>No reviews yet</h3>
                <p>Your previous code reviews will appear here.</p>
            </div>
        `;

        return;
    }

    historyList.innerHTML = history.map(item => {

        const date = new Date(item.createdAt);

        const formattedDate = isNaN(date.getTime())
            ? "Unknown date"
            : date.toLocaleString();

        const score = Number.isFinite(item.score)
            ? `${escapeHTML(item.score)}/100`
            : "Not available";

        return `
            <div class="history-item">

                <div class="history-details">

                    <h3>${escapeHTML(item.language.toUpperCase())} Review</h3>

                    <p>Score: <strong>${score}</strong></p>

                    <small>${escapeHTML(formattedDate)}</small>

                </div>

                <div class="history-actions">

                    <button
                        type="button"
                        class="open-history-button"
                        data-id="${escapeHTML(item.id)}">
                        View Review
                    </button>

                    <button
                        type="button"
                        class="delete-history-button"
                        data-id="${escapeHTML(item.id)}">
                        Delete
                    </button>

                </div>

            </div>
        `;

    }).join("");
}


// Open an older review
function openHistoryReview(id) {

    const history = getHistory();

    const item = history.find(review => review.id === id);

    if (!item) {
        showError("This review could not be found.");
        return;
    }

    codeInput.value = item.code;
    languageInput.value = item.language;

    result.innerHTML = formatReview(item.review);

    error.style.display = "none";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// Delete one review
function deleteHistoryReview(id) {

    const confirmed = confirm("Delete this review from history?");

    if (!confirmed) {
        return;
    }

    const history = getHistory();

    const updatedHistory = history.filter(item => item.id !== id);

    if (saveHistory(updatedHistory)) {
        renderHistory();
    }
}


// Clear all history
function clearAllHistory() {

    const history = getHistory();

    if (history.length === 0) {
        alert("There is no review history to clear.");
        return;
    }

    const confirmed = confirm("Are you sure you want to delete all saved reviews?");

    if (!confirmed) {
        return;
    }

    if (saveHistory([])) {
        renderHistory();
        alert("Review history cleared successfully.");
    }
}


// Format AI review
function formatReview(review) {

    const score = extractScore(review);

    let scoreCard = "";

    if (score !== null) {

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

    const reviewWithoutScore = review
        .replace(/SCORE:\s*\d{1,3}/i, "")
        .trim();

    let formatted = escapeHTML(reviewWithoutScore);

    const codeBlocks = [];

    formatted = formatted.replace(
        /```(?:[a-zA-Z0-9_+-]+)?\s*([\s\S]*?)```/g,
        (match, code) => {
            const placeholder = `CODEBLOCK${codeBlocks.length}END`;
            codeBlocks.push(`<pre><code>${code.trim()}</code></pre>`);
            return placeholder;
        }
    );

    formatted = formatted.replace(
        /^###\s*(.*?)$/gm,
        "<h3>$1</h3>"
    );

    formatted = formatted.replace(
        /\*\*(.*?)\*\*/g,
        "<strong>$1</strong>"
    );

    formatted = formatted.replace(
        /`([^`]+)`/g,
        "<code>$1</code>"
    );

    formatted = formatted.replace(
        /^\s*[-*]\s+(.*)$/gm,
        "<li>$1</li>"
    );

    formatted = formatted.replace(/\n/g, "<br>");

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


// Submit code for AI review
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

        // Save successful review to browser history
        addToHistory(code, language, data.review);

    } catch (err) {

        console.error("Review error:", err);

        result.textContent = "Unable to complete the code review.";

        showError(
            err.message || "Could not connect to the backend."
        );

    } finally {

        loading.style.display = "none";

        reviewButton.disabled = false;
        reviewButton.textContent = "Review Code";
    }
}


// Clear code editor
function clearCode() {

    codeInput.value = "";

    result.innerHTML = `
        <div class="welcome">
            <h3>Your Review Starts Here</h3>
            <p>Enter your code and click Review Code.</p>
            <p>Your AI-powered analysis will appear here.</p>
        </div>
    `;

    error.style.display = "none";
}


// Copy review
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


// Event listeners
reviewButton.addEventListener("click", reviewCode);

clearButton.addEventListener("click", clearCode);

copyButton.addEventListener("click", copyReview);

clearHistoryButton.addEventListener("click", clearAllHistory);


// Handle history buttons
historyList.addEventListener("click", event => {

    const openButton = event.target.closest(".open-history-button");
    const deleteButton = event.target.closest(".delete-history-button");

    if (openButton) {
        openHistoryReview(openButton.dataset.id);
    }

    if (deleteButton) {
        deleteHistoryReview(deleteButton.dataset.id);
    }
});


// Load history when application starts
renderHistory();
// Source Code File Upload
const fileUpload = document.getElementById("fileUpload");
const fileName = document.getElementById("fileName");

if (fileUpload) {
    fileUpload.addEventListener("change", function () {
        const file = this.files[0];

        if (!file) {
            fileName.textContent = "No file selected";
            return;
        }

        const allowedExtensions = ["py", "js", "java", "cpp", "c"];
        const extension = file.name.split(".").pop().toLowerCase();

        if (!allowedExtensions.includes(extension)) {
            showError("Please upload a supported code file.");
            this.value = "";
            return;
        }

        if (file.size > 100 * 1024) {
            showError("File size must be less than 100 KB.");
            this.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {
            codeInput.value = event.target.result;
            fileName.textContent = file.name;
            error.style.display = "none";
        };

        reader.onerror = function () {
            showError("Unable to read this file. Please try again.");
        };

        reader.readAsText(file);
    });
}