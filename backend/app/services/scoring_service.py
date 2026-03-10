import librosa
import numpy as np
import re

FILLERS = ["um", "uh", "like", "you know", "actually", "basically", "literally", "right", "so"]


def extract_audio_metrics(audio_path: str, transcript: str) -> dict:
    """
    Extract all speech metrics from audio using librosa.
    Returns raw metrics used for scoring.
    """
    try:
        y, sr = librosa.load(audio_path, sr=16000)
        duration = librosa.get_duration(y=y, sr=sr)
    except Exception as e:
        print("Librosa load error:", e)
        return _default_metrics()

    words = transcript.split() if transcript else []
    wpm = len(words) / (duration / 60) if duration > 0 else 0

    # Silence / Pause Detection
    intervals = librosa.effects.split(y, top_db=28)
    silence_durations = []
    prev_end = 0
    for start, end in intervals:
        silence = (start - prev_end) / sr
        if silence > 0.8:  # pauses > 800ms
            silence_durations.append(silence)
        prev_end = end

    pause_count = len(silence_durations)
    mean_pause = float(np.mean(silence_durations)) if silence_durations else 0

    # RMS Energy
    rms = librosa.feature.rms(y=y)[0]
    energy_mean = float(np.mean(rms))
    energy_var = float(np.var(rms))

    # Pitch / Pitch Variation
    pitches, magnitudes = librosa.piptrack(y=y, sr=sr)
    pitch_vals = pitches[magnitudes > np.median(magnitudes) + 1e-6]
    pitch_std = float(np.std(pitch_vals)) if len(pitch_vals) > 0 else 0

    # Filler Words
    transcript_lower = (transcript or "").lower()
    filler_count = sum(
        len(re.findall(rf"\b{re.escape(f)}\b", transcript_lower))
        for f in FILLERS
    )

    # Word confidence from Whisper not available in plain transcribe,
    # use speech rate consistency as pronunciation proxy
    # Articulation rate (syllables/sec approximation)
    articulation_rate = wpm * 0.85 / 60  # syllables per second approx

    return {
        "duration": float(duration),
        "wpm": float(round(wpm, 2)),
        "pause_count": int(pause_count),
        "mean_pause": float(round(mean_pause, 3)),
        "energy_mean": float(round(energy_mean, 6)),
        "energy_var": float(round(energy_var, 8)),
        "pitch_std": float(round(pitch_std, 2)),
        "filler_count": int(filler_count),
        "articulation_rate": float(round(articulation_rate, 3)),
        "word_count": len(words),
    }


def _default_metrics() -> dict:
    return {
        "duration": 0, "wpm": 0, "pause_count": 0, "mean_pause": 0,
        "energy_mean": 0, "energy_var": 0, "pitch_std": 0,
        "filler_count": 0, "articulation_rate": 0, "word_count": 0
    }


def calculate_scores(metrics: dict) -> dict:
    """
    Pure metric-based scoring — no ML models.
    All scores are 0-100 with accompanying reasons.
    """
    wpm = metrics["wpm"]
    pause_count = metrics["pause_count"]
    mean_pause = metrics["mean_pause"]
    energy_var = metrics["energy_var"]
    energy_mean = metrics["energy_mean"]
    filler_count = metrics["filler_count"]
    pitch_std = metrics["pitch_std"]
    word_count = metrics["word_count"]
    duration = metrics["duration"]

    # ── FLUENCY ──────────────────────────────────────────────────────────────
    # Combination of: filler ratio, pause frequency, overall smoothness
    filler_ratio = filler_count / max(word_count, 1)
    fluency = 100 - (filler_ratio * 300) - (pause_count * 3) - (mean_pause * 15)
    fluency = float(np.clip(fluency, 10, 100))
    if fluency >= 80:
        fluency_reason = f"Very smooth delivery with few fillers ({filler_count}) and minimal hesitations."
    elif fluency >= 60:
        fluency_reason = f"Decent fluency but {filler_count} filler word(s) and {pause_count} pause(s) reduced the score."
    else:
        fluency_reason = f"Frequent interruptions: {filler_count} filler word(s), {pause_count} pause(s), avg {mean_pause:.1f}s each."

    # ── PRONUNCIATION ────────────────────────────────────────────────────────
    # Proxy: pitch stability (consistent articulation = stable pitch) + WPM proximity to clear speech range
    # Clear speakers: 120-180 WPM, stable pitch
    pitch_score = max(0, 100 - (pitch_std / 50))  # high pitch std = inconsistent articulation
    wpm_clarity = 100 - abs(wpm - 150) * 0.4   # penalize too fast/slow
    pronunciation = float(np.clip(0.6 * pitch_score + 0.4 * wpm_clarity, 10, 100))
    if pronunciation >= 80:
        pronunciation_reason = "Clear articulation with consistent pitch and good speech rate."
    elif pronunciation >= 60:
        pronunciation_reason = f"Generally clear but pitch variation ({pitch_std:.0f}) suggests some inconsistency in articulation."
    else:
        pronunciation_reason = f"High pitch irregularity ({pitch_std:.0f}) and irregular pace ({wpm:.0f} WPM) suggest pronunciation issues."

    # ── PACE ─────────────────────────────────────────────────────────────────
    # Ideal interview pace: 120-160 WPM
    ideal_wpm = 140
    deviation = abs(wpm - ideal_wpm)
    if deviation <= 20:
        pace = 100
        pace_reason = f"Excellent pace at {wpm:.0f} WPM — right in the ideal interview range (120-160 WPM)."
    elif deviation <= 40:
        pace = 100 - (deviation - 20) * 1.5
        direction = "fast" if wpm > ideal_wpm else "slow"
        pace_reason = f"Slightly {direction} at {wpm:.0f} WPM (ideal: 120-160 WPM)."
    else:
        pace = max(10, 100 - deviation * 1.5)
        direction = "too fast" if wpm > ideal_wpm else "too slow"
        pace_reason = f"Speaking {direction} at {wpm:.0f} WPM — aim for 120-160 WPM for clarity."
    pace = float(np.clip(pace, 10, 100))

    # ── ENERGY ───────────────────────────────────────────────────────────────
    # Higher RMS energy variation = more expressive and engaged delivery
    # Normalize energy_var to 0-100 range (typical range: 1e-7 to 5e-4)
    energy_score = min(100.0, float(energy_var) * 250000)
    energy_score = max(10.0, round(energy_score, 2))
    if energy_score >= 75:
        energy_reason = "Dynamic vocal energy — engaged and expressive delivery."
    elif energy_score >= 50:
        energy_reason = "Moderate vocal energy — some variation but could be more expressive."
    else:
        energy_reason = "Low vocal energy variation — monotone delivery reduces engagement."

    return {
        "fluency_score": round(fluency, 1),
        "fluency_reason": fluency_reason,
        "pronunciation_score": round(pronunciation, 1),
        "pronunciation_reason": pronunciation_reason,
        "pace_score": round(pace, 1),
        "pace_reason": pace_reason,
        "energy_score": round(energy_score, 1),
        "energy_reason": energy_reason,
    }