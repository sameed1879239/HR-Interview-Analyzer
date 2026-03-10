from google import genai
import os

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

def correct_transcript(raw_text):

    prompt = f"""
You are correcting a speech-to-text transcript from a job interview.

Rules:
- Fix ONLY wrongly recognized words caused by pronunciation errors.
- Use sentence context to correct meaning.
- Do NOT rewrite sentences.
- Do NOT improve vocabulary.
- Preserve original structure.

Transcript:
{raw_text}
"""

    response = client.models.generate_content(
    model="gemini-flash-latest",
    contents=prompt,
    config={"temperature": 0.0}
    )

    return response.text.strip()