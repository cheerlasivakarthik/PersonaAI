from pathlib import Path

from PyPDF2 import PdfReader
from docx import Document


def extract_text(file_path: str) -> str:
    path = Path(file_path)

    if path.suffix.lower() == ".pdf":
        reader = PdfReader(file_path)

        text = ""

        for page in reader.pages:
            page_text = page.extract_text()

            if page_text:
                text += page_text + "\n"

        return text.strip()

    elif path.suffix.lower() == ".docx":
        document = Document(file_path)

        text = []

        for paragraph in document.paragraphs:
            if paragraph.text.strip():
                text.append(paragraph.text)

        return "\n".join(text).strip()

    else:
        raise ValueError("Only PDF and DOCX files are supported.")