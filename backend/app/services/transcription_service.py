import os
from groq import AsyncGroq
from app.config import GROQ_API_KEY

_client = None

def _get_client():
    global _client
    if _client is None:
        _client = AsyncGroq(api_key=GROQ_API_KEY)
    return _client

async def transcribe_audio(audio_path: str) -> dict:
    """
    Transcribe audio using Groq API for massive speed improvements.
    """
    client = _get_client()
    
    try:
        with open(audio_path, "rb") as file:
            transcription = await client.audio.transcriptions.create(
                file=(os.path.basename(audio_path), file.read()),
                model="whisper-large-v3-turbo",
                language="en"
            )
            
        return {
            "transcript": transcription.text.strip(),
            "avg_word_confidence": 0.85, # Groq doesn't provide word-level confidence yet, so we assume a baseline
        }
    except Exception as e:
        print(f"Groq Transcription Error: {e}")
        # Fallback if API fails
        return {
            "transcript": "Transcription could not be completed due to an error.",
            "avg_word_confidence": 0.0,
        }
