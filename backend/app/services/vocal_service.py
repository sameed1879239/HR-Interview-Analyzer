from google import genai
from app.config import GEMINI_API_KEY
import re

client = genai.Client(api_key=GEMINI_API_KEY)

def get_vocal_score_from_gemini(speech_data):

    prompt = f"""
You are an HR communication evaluator.

Evaluate the candidate's verbal fluency based on:

Words Per Minute: {speech_data['wpm']}
Articulation Rate: {speech_data['articulation_rate']}
Mean Pause Duration: {speech_data['mean_pause_duration']}
Pause Count: {speech_data['pause_count']}
Pitch Variation: {speech_data['pitch_variation']}
Energy Variation: {speech_data['energy_variation']}
Filler Count: {speech_data['filler_count']}

Transcript:
{speech_data['transcript']}

Rules:
- Judge fluency based on speaking flow.
- Ignore grammar mistakes.
- Focus on delivery confidence.

Return ONLY a number between 0 to 100.
"""

    response = client.models.generate_content(
        model="gemini-2.0-flash-lite",
        contents=prompt
    )

    text = response.text

    numbers = re.findall(r'\d+\.?\d*', text)

    if numbers:
        return float(numbers[0])
    else:
        return 50.0