from google import genai
from app.config import GEMINI_API_KEY

client = genai.Client(api_key=GEMINI_API_KEY)


def generate_feedback(speech_data, face_data, final_score):

    prompt = f"""
You are a professional HR interviewer evaluating a candidate.

Candidate Interview Analysis Data:

Fluency Score: {speech_data['fluency_score']}
Pronunciation Score: {speech_data['pronunciation_score']}
Grammar Score: {speech_data['grammar_score']}
Posture Score: {face_data['posture_score']}

Overall Interview Confidence Score: {final_score}

Transcript:
{speech_data['transcript']}

IMPORTANT RULES:
- Keep feedback short (4-5 lines).
- Mention 2 communication mistakes if any.
- Mention 1 posture/body language suggestion.
- Give 2 improvement suggestions.
- Be constructive and professional.

Return only feedback text.
"""

    try:
        response = client.models.generate_content(
            model="gemini-1.5-flash",
            contents=prompt
        )
        return response.text.strip()

    except Exception as e:
        print("Gemini API Failed:", e)

        # 🚨 ALTERNATIVE FEEDBACK (When quota is exceeded)
        return fallback_feedback(speech_data, face_data, final_score)



# 🔁 FALLBACK FEEDBACK SYSTEM (No Gemini Required)
def fallback_feedback(speech_data, face_data, final_score):

    feedback = ""

    if speech_data['fluency_score'] < 50:
        feedback += "Your speaking fluency needs improvement. Try reducing long pauses while answering.\n"

    if speech_data['pronunciation_score'] < 50:
        feedback += "Work on clearer pronunciation of words to improve understandability.\n"

    if speech_data['grammar_score'] < 50:
        feedback += "Focus on forming grammatically correct sentences during responses.\n"

    if face_data['posture_score'] < 60:
        feedback += "Maintain an upright posture to appear more confident during interviews.\n"

    feedback += "Practice mock interviews regularly to improve your overall communication confidence."

    return feedback