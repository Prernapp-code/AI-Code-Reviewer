# AI Code Reviewer

An AI-powered code review application that analyzes source code and provides intelligent feedback on bugs, code quality, security vulnerabilities, and performance using Google's Gemini API.

## Features

- **Automated Code Review:** Analyze source code using AI.
- **Bug Detection:** Identify potential bugs and logical errors.
- **Code Quality Analysis:** Receive suggestions for cleaner, more maintainable code.
- **Security Review:** Identify potential security issues.
- **Performance Analysis:** Get recommendations for performance improvements.
- **Improved Code:** Receive an improved version of submitted code.
- **Multiple Languages:** Submit code with its programming language specified.

## Technologies Used

| Component | Technology |
|---|---|
| Backend | Python, FastAPI |
| AI Integration | Google Gemini API |
| Frontend | HTML, CSS, JavaScript |
| Data Validation | Pydantic |
| Environment Management | python-dotenv |

## Project Structure

```text
AI-Code-Reviewer/
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── .env                 # Create locally; never upload
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Python 3.10 or later
- Google Gemini API key
- A modern web browser

### 1. Clone the repository

```bash
git clone https://github.com/Prernapp-code/AI-Code-Reviewer.git
cd AI-Code-Reviewer
```

### 2. Set up the backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure the Gemini API key

Create a `.env` file inside the `backend` folder.

Add:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Replace the placeholder with your own Gemini API key.

**Important:** Never share or upload your actual API key.

### 4. Start the backend server

From the backend folder, run:

```bash
uvicorn main:app --reload
```

The backend will run at:

`http://127.0.0.1:8000`

FastAPI interactive API documentation:

`http://127.0.0.1:8000/docs`

### 5. Run the frontend

Open `frontend/index.html` in your browser, or use the VS Code Live Server extension if configured.

## API Endpoint

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Checks backend status |
| POST | `/review` | Analyzes submitted source code |

### Example Request

```json
{
  "code": "print('Hello World')",
  "language": "Python"
}
```

The review endpoint returns a response containing the selected programming language and AI-generated code review.

## Future Enhancements

- Support for additional programming languages.
- User authentication and review history.
- Downloadable code review reports.
- More advanced code analysis and testing.

## Author

**Prerna Sao**

GitHub: [Prernapp-code](https://github.com/Prernapp-code)

---

*Developed as a project to explore AI-powered software development tools and automated code analysis.*
