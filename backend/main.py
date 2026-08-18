from pathlib import Path

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel

from backend.document_parser import extract_text
from backend.ai_service import ask_ai


app = FastAPI()

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

app.mount(
    "/frontend",
    StaticFiles(directory="frontend"),
    name="frontend"
)


# Temporary storage for the uploaded profile
profile_text = ""


class ChatRequest(BaseModel):
    question: str


@app.get("/")
def home():
    return FileResponse("frontend/index.html")


@app.post("/upload")
async def upload_profile(file: UploadFile = File(...)):

    global profile_text

    allowed_types = {
        ".pdf",
        ".docx"
    }

    extension = Path(file.filename).suffix.lower()

    if extension not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are supported."
        )

    filename = Path(file.filename).name
    file_path = UPLOAD_DIR / filename

    content = await file.read()

    with open(file_path, "wb") as output_file:
        output_file.write(content)

    try:
        extracted_text = extract_text(str(file_path))
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not read document: {error}"
        )

    profile_text = extracted_text

    return {
        "message": "Profile uploaded successfully",
        "filename": filename,
        "characters_extracted": len(extracted_text)
    }


@app.post("/chat")
def chat(request: ChatRequest):

    if not profile_text:
        raise HTTPException(
            status_code=400,
            detail="Please upload a profile first."
        )

    answer = ask_ai(
        profile_text,
        request.question
    )

    return {
        "question": request.question,
        "answer": answer
    }