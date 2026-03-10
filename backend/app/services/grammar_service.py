from google import genai
from app.config import GEMINI_API_KEY
import json
import re

client = genai.Client(api_key=GEMINI_API_KEY)

def analyze_grammar(transcript):

    prompt = f"""
You are a strict English grammar evaluator.

IMPORTANT:
- Evaluate ONLY grammatical correctness.
- DO NOT judge fluency.
- DO NOT judge speaking flow.
- DO NOT judge confidence.
- DO NOT judge pauses or delivery.

Return ONLY valid JSON. No markdown fences. No explanation.

JSON format ONLY:

{{
  "corrected_text": "grammatically improved version",
  "grammar_score": integer between 0 and 100,
  "issues": ["brief grammar mistake 1", "brief grammar mistake 2"]
}}

grammar_score must be based ONLY on:
- sentence tense
- subject-verb agreement
- article usage
- prepositions
- pluralization
- sentence formation

Candidate Answer:
{transcript}
"""

    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash-lite",
            contents=prompt
        )

        clean_text = response.text.strip()
        # Strip markdown code fences if Gemini wraps in ```json ... ```
        clean_text = re.sub(r"^```(?:json)?\s*", "", clean_text)
        clean_text = re.sub(r"\s*```$", "", clean_text)
        clean_text = clean_text.strip()

        return json.loads(clean_text)

    except Exception as e:
        print("Grammar service error:", e)
        return {
            "corrected_text": transcript,
            "grammar_score": 70,
            "issues": ["Fallback grammar evaluation"]
        }