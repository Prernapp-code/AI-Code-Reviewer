# AI Code Reviewer

An AI-powered code review application that analyzes source code and provides intelligent feedback on bugs, code quality, security vulnerabilities, and performance using Google's Gemini API.

## Features

- Automated code review using AI
- Bug and logical error identification
- Code quality analysis
- Security vulnerability review
- Performance improvement suggestions
- Improved code generation

## Technologies Used

- **Backend:** Python, FastAPI
- **AI Integration:** Google Gemini API
- **Frontend:** HTML, CSS, JavaScript
- **Data Validation:** Pydantic
- **Environment Management:** python-dotenv

## Project Structure

```text
AI-Code-Reviewer/
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ main.py
â”‚   â””â”€â”€ requirements.txt
â”œâ”€â”€ frontend/
â”‚   â”œâ”€â”€ index.html
â”‚   â”œâ”€â”€ style.css
â”‚   â””â”€â”€ script.js
â”œâ”€â”€ .gitignore
â””â”€â”€ README.md
```

## Installation and Setup

### Prerequisites

- Python 3.10+
- Google Gemini API key
- Modern web browser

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

Activate on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure environment variables

Create a `.env` file inside the backend folder:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Never upload your actual API key.

### 4. Run the backend

From the backend directory:

```bash
uvicorn main:app --reload
```

Backend URL: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

### 5. Run the frontend

Open `frontend/index.html` in your browser.

If using VS Code Live Server, launch the frontend through Live Server.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend status |
| POST | `/review` | Review submitted code |

## Future Enhancements

- Support for additional programming languages
- User authentication and review history
- Downloadable code review reports
- Advanced code analysis

## Author

**Prerna Sao**

GitHub: https://github.com/Prernapp-code
