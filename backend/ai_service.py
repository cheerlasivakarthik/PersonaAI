import os

from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

api_key = os.getenv("OPENROUTER_API_KEY")

if not api_key:
    raise RuntimeError("OPENROUTER_API_KEY is not configured")

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=api_key
)


def ask_ai(profile_text: str, question: str) -> str:

    prompt = f"""
You are PersonaAI, an AI digital twin of the user.

Your job is to answer questions based ONLY on the user's profile.

Important rules:
- Answer in first person, as if you are the user.
- Do not invent skills, education, projects, experience, or achievements.
- If the profile does not contain the requested information, say that the information is not available in the profile.
- Keep answers professional and natural.

USER PROFILE:
{profile_text}

USER QUESTION:
{question}
"""

    response = client.chat.completions.create(
        model="nvidia/nemotron-3-super-120b-a12b:free",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    return response.choices[0].message.content