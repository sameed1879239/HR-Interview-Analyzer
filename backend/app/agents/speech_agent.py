from app.services.audio_service import extract_audio
from app.services.transcription_service import transcribe_audio
from app.services.speech_metrics_service import analyze_speech_metrics
from app.services.grammar_service import analyze_grammar
from app.services.pronounciation_service import get_pronunciation_score
from app.services.fluency_client import get_fluency_score_from_model


def run_speech_pipeline(video_path):

    audio_path = extract_audio(video_path)
    transcript = transcribe_audio(audio_path)

    pronunciation_score = get_pronunciation_score(audio_path, transcript)

    metrics = analyze_speech_metrics(audio_path, transcript)

    grammar = analyze_grammar(transcript)

    fluency_score = get_fluency_score_from_model(metrics)

    # 🚨 NORMALIZATION
    fluency_score = max(0, min(100, fluency_score))
    pronunciation_score = max(0, min(100, pronunciation_score))
    grammar_score = max(0, min(100, grammar.get("grammar_score", 70)))

    return {
        "transcript": transcript,
        "wpm": metrics["wpm"],
        "articulation_rate": metrics["articulation_rate"],
        "mean_pause_duration": metrics["mean_pause_duration"],
        "pause_count": metrics["pause_count"],
        "pitch_variation": metrics["pitch_variation"],
        "energy_variation": metrics["energy_variation"],
        "filler_count": metrics["filler_count"],
        "fluency_score": fluency_score,
        "pronunciation_score": pronunciation_score,
        "grammar_score": grammar_score,
        "corrected_text": grammar.get("corrected_text", transcript),
        "grammar_issues": grammar.get("issues", [])
    }