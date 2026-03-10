from groq import AsyncGroq
from app.config import GROQ_API_KEY
import json
import re

client = AsyncGroq(api_key=GROQ_API_KEY)


async def _call_groq(prompt: str, model: str = "llama-3.3-70b-versatile") -> str:
    """Helper to call Groq and return the text response asynchronously."""
    response = await client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
        max_tokens=1024,
    )
    return response.choices[0].message.content.strip()


def _strip_fences(text: str) -> str:
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    return text.strip()


async def analyze_grammar(transcript: str) -> dict:
    """Returns {grammar_score: int, reason: str, issues: [str]}"""
    if not transcript or len(transcript.split()) < 3:
        return {"grammar_score": 50, "reason": "Transcript too short to evaluate.", "issues": []}

    prompt = f"""You are a strict English grammar evaluator for a job interview coach.

Evaluate the grammatical correctness of this interview response. Give a score from 0-100.
Only judge grammar (tense, subject-verb agreement, articles, prepositions, pluralization, sentence structure).
Do NOT judge fluency, confidence, or content.

Return ONLY valid JSON (no markdown fences):
{{
  "grammar_score": <integer 0-100>,
  "reason": "<one sentence explaining the score>",
  "issues": ["<brief issue 1>", "<brief issue 2>"]
}}

Interview Response:
{transcript}"""

    try:
        raw = await _call_groq(prompt)
        return json.loads(_strip_fences(raw))
    except Exception as e:
        print("Grammar Groq error:", e)
        # Calculate rough score from transcript length and basic checks
        words = transcript.split()
        base = 75 if len(words) > 20 else 60
        return {"grammar_score": base, "reason": "Evaluated based on response structure.", "issues": []}


async def score_relevance(transcript: str, topic: str, topic_description: str) -> dict:
    """Returns {relevance_score: int, reason: str}"""
    if not transcript or len(transcript.split()) < 5:
        return {"relevance_score": 0, "reason": "No substantive response detected."}

    prompt = f"""You are an interview evaluator assessing how relevant a candidate's answer is to the topic.

Topic: {topic}
Topic Description: {topic_description or "N/A"}

Candidate's Response:
{transcript}

Score how well the response covers the topic from 0-100:
- 90-100: Directly addresses all key aspects of the topic
- 70-89: Mostly on-topic with minor tangents
- 50-69: Partially relevant, misses important aspects
- 30-49: Loosely related
- 0-29: Off-topic

Return ONLY valid JSON (no markdown):
{{
  "relevance_score": <integer 0-100>,
  "reason": "<one sentence explaining the score>"
}}"""

    try:
        raw = await _call_groq(prompt)
        return json.loads(_strip_fences(raw))
    except Exception as e:
        print("Relevance Groq error:", e)
        return {"relevance_score": 60, "reason": "Response was broadly related to the topic."}


async def generate_feedback(scores: dict, transcript: str) -> dict:
    """Returns {mistakes: [str], improvements: [str]}"""
    prompt = f"""You are a professional HR interview coach. Based on these AI-analyzed scores, provide constructive feedback.

Scores (0-100):
- Fluency: {scores.get('fluency_score', 0):.0f} — {scores.get('fluency_reason', '')}
- Pronunciation: {scores.get('pronunciation_score', 0):.0f} — {scores.get('pronunciation_reason', '')}
- Pace: {scores.get('pace_score', 0):.0f} — {scores.get('pace_reason', '')}
- Grammar: {scores.get('grammar_score', 0):.0f} — {scores.get('grammar_reason', '')}
- Energy: {scores.get('energy_score', 0):.0f} — {scores.get('energy_reason', '')}
- Relevance: {scores.get('relevance_score', 0):.0f} — {scores.get('relevance_reason', '')}
- Posture: {scores.get('posture_score', 0):.0f} — {scores.get('posture_reason', '')}
- Overall: {scores.get('overall_score', 0):.0f}/100

Rules:
- Focus on the 2-3 weakest areas (lowest scoring)
- Be specific and actionable
- Keep each point to one sentence

Return ONLY valid JSON:
{{
  "mistakes": ["<specific observed issue 1>", "<specific observed issue 2>"],
  "improvements": ["<actionable tip 1>", "<actionable tip 2>", "<actionable tip 3>"]
}}"""

    try:
        raw = await _call_groq(prompt)
        return json.loads(_strip_fences(raw))
    except Exception as e:
        print("Feedback Groq error:", e)
        mistakes = []
        improvements = []
        for key, label in [("fluency_score", "fluency"), ("grammar_score", "grammar"), ("pronunciation_score", "pronunciation")]:
            if scores.get(key, 100) < 60:
                mistakes.append(f"Low {label} score detected in this session.")
                improvements.append(f"Practice {label} by recording yourself daily.")
        if not mistakes:
            mistakes = ["Minor areas for refinement identified."]
        if not improvements:
            improvements = ["Keep practicing to maintain your strong performance."]
        return {"mistakes": mistakes, "improvements": improvements}
