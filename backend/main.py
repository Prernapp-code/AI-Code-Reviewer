from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
from dotenv import load_dotenv
import os

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))


class CodeRequest(BaseModel):
    code: str
    language: str


@app.get("/")
def home():
    return {"message": "AI Code Reviewer Backend is running!"}


@app.post("/review")
def review_code(request: CodeRequest):

    prompt = f"""
You are an expert software code reviewer.

Review the following {request.language} code.

CODE:
{request.code}

Give the response in exactly this structure:

SCORE: [number from 0 to 100]

### 1. Bugs
Explain bugs or logical errors.

### 2. Code Quality
Explain code quality problems.

### 3. Security
Explain security issues.

### 4. Performance
Explain performance issues.

### 5. Suggestions
Give useful improvements.

### 6. Improved Code
Provide the corrected and improved version of the code.

Important:
- SCORE must be a number between 0 and 100.
- Do not add another SCORE anywhere.
- Be clear and concise.
"""

    response = client.models.generate_content(
        model="gemini-3.6-flash",
        contents=prompt
    )

    review = response.text

    return {
        "message": "Code reviewed successfully!",
        "language": request.language,
        "review": review
    }