from google import genai
from app.config import GEMINI_API_KEY
import json
import re

client = genai.Client(api_key=GEMINI_API_KEY)

def generate_feedback(speech_data, face_data, final_score):

    prompt = f"""
You are a professional HR Interview Coach.

IMPORTANT:
Base your feedback ONLY on the provided ML scores.
DO NOT re-evaluate fluency or pronunciation.
Return ONLY valid JSON. No markdown. No explanation.

ML Analysis Results:

Fluency Score: {speech_data['fluency_score']}
Pronunciation Score: {speech_data['pronunciation_score']}
Grammar Score: {speech_data['grammar_score']}
Posture Confidence: {face_data.get('physical_confidence', 'Neutral')}
Overall Interview Score: {final_score}

Return JSON in this exact format:
{{
  "mistakes": ["specific mistake 1", "specific mistake 2"],
  "improvements": ["specific improvement tip 1", "specific improvement tip 2"]
}}

Rules:
- Include 1-2 mistakes and 2-3 improvements based on the weak scores.
- Be specific and actionable.
- Keep each item to one sentence.
"""

    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash-lite",
            contents=prompt
        )
        clean_text = response.text.strip()
        # Strip markdown fences
        clean_text = re.sub(r"^```(?:json)?\s*", "", clean_text)
        clean_text = re.sub(r"\s*```$", "", clean_text)
        clean_text = clean_text.strip()
        return json.loads(clean_text)

    except Exception as e:
        print("Gemini feedback error:", e)

        # 🔁 FALLBACK – return structured object
        mistakes = []
        improvements = []

        if speech_data['fluency_score'] < 60:
            mistakes.append("Speaking pace is inconsistent with noticeable hesitations.")
            improvements.append("Practice answering with the STAR method to build a smooth, structured flow.")

        if speech_data['pronunciation_score'] < 60:
            mistakes.append("Some words were unclear or mispronounced.")
            improvements.append("Work on enunciating technical and common words more clearly.")

        if speech_data['grammar_score'] < 60:
            mistakes.append("Grammatical errors detected in the response.")
            improvements.append("Review subject-verb agreement and tense consistency.")

        if face_data.get('physical_confidence', 'Neutral') in ["Low", "Neutral"]:
            improvements.append("Maintain upright posture and look directly at the camera to project confidence.")

        if not mistakes:
            mistakes.append("Minor room for improvement in delivery.")
        if not improvements:
            improvements.append("Keep practicing to maintain your strong performance.")

        return {"mistakes": mistakes, "improvements": improvements}