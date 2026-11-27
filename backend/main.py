
import os

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator
from typing import Literal
from google import genai


# Load environment variables
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")


# Initialize FastAPI
app = FastAPI(
    title="AI Code Reviewer API",
    description="An AI-powered code review API using Google Gemini.",
    version="1.0.0"
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"]
)


# Initialize Gemini client only when an API key is available
client = (
    genai.Client(api_key=GEMINI_API_KEY)
    if GEMINI_API_KEY
    else None
)


# Supported programming languages
SupportedLanguage = Literal[
    "python",
    "javascript",
    "java",
    "cpp",
    "c"
]


# Request validation
class CodeRequest(BaseModel):

    code: str = Field(
        ...,
        min_length=1,
        max_length=20000,
        description="Source code to review"
    )

    language: SupportedLanguage

    @field_validator("code")
    @classmethod
    def validate_code(cls, value):
        if not value.strip():
            raise ValueError("Code cannot be empty.")

        return value


# Home endpoint
@app.get("/")
def home():
    return {
        "message": "AI Code Reviewer Backend is running!",
        "version": "1.0.0"
    }


# Health check endpoint
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "gemini_configured": client is not None
    }


# Code review endpoint
@app.post("/review")
def review_code(request: CodeRequest):

    # Check API key
    if client is None:
        raise HTTPException(
            status_code=503,
            detail="Gemini API key is not configured. Please check your backend .env file."
        )

    # Prepare AI prompt
    prompt = f"""
You are an experienced software engineer and professional code reviewer.

Analyze the following {request.language} source code carefully.

SOURCE CODE:
{request.code}

Provide your review using exactly this structure:

SCORE: [number between 0 and 100]

### 1. Bugs
Identify logical errors, syntax errors, and incorrect behavior.

### 2. Code Quality
Evaluate readability, maintainability, naming, structure, and coding practices.

### 3. Security
Identify possible security vulnerabilities.
If none are found, clearly state that.

### 4. Performance
Identify inefficient operations and performance issues.
If none are found, clearly state that.

### 5. Suggestions
Provide practical and specific recommendations.

### 6. Improved Code
Provide the complete corrected version of the source code.
Preserve the original programming language.

IMPORTANT RULES:
- Give exactly one SCORE.
- SCORE must be an integer between 0 and 100.
- Do not invent problems that are not present.
- Explain findings clearly.
- If a category has no issues, explicitly mention that.
- Return valid and readable code in the Improved Code section.
- Do not execute the submitted code.
"""

    try:

        # Generate AI review
        response = client.models.generate_content(
            model="gemini-3.6-flash",
            contents=prompt
        )

        review = response.text

        if not review:
            raise HTTPException(
                status_code=502,
                detail="Gemini returned an empty review. Please try again."
            )

        return {
            "message": "Code reviewed successfully!",
            "language": request.language,
            "review": review
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Unable to generate the code review. Please check your Gemini API configuration or try again later."
        )
