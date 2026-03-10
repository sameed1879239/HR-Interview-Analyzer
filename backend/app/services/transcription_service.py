import whisper
import numpy as np

_model = None

def _get_model():
    global _model
    if _model is None:
        _model = whisper.load_model("small")
    return _model


def transcribe_audio(audio_path: str) -> dict:
    """
    Transcribe audio and return transcript text plus word-level data
    for pronunciation scoring.
    """
    model = _get_model()
    result = model.transcribe(audio_path, word_timestamps=True, language="en")

    transcript = result["text"].strip()

    # Extract word confidences if available
    word_confidences = []
    for segment in result.get("segments", []):
        for word_info in segment.get("words", []):
            prob = word_info.get("probability", None)
            if prob is not None:
                word_confidences.append(float(prob))

    avg_confidence = float(np.mean(word_confidences)) if word_confidences else 0.75

    return {
        "transcript": transcript,
        "avg_word_confidence": avg_confidence,
    }