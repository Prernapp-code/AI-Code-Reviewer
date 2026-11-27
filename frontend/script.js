const reviewButton = document.getElementById("reviewButton");
const codeInput = document.getElementById("code");
const languageInput = document.getElementById("language");
const result = document.getElementById("result");

reviewButton.addEventListener("click", async () => {

    const code = codeInput.value;
    const language = languageInput.value;

    if (code.trim() === "") {
        result.textContent = "Please enter some code first.";
        return;
    }

    result.textContent = "Sending code for review...";

    try {
        const response = await fetch("http://127.0.0.1:8000/review", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                code: code,
                language: language
            })
        });

        const data = await response.json();

        resultDiv.innerHTML = `
    <div class="review-section">
        ${formatReview(data.review)}
    </div>
`;

    } catch (error) {
        result.textContent = "Error connecting to backend.";
        console.error(error);
    }
});