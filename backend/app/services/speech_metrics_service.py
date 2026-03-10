import librosa
import numpy as np
import re

FILLERS = ["um", "uh", "like", "you know", "actually", "basically"]

def analyze_speech_metrics(audio_path, transcript):

    # Load audio
    y, sr = librosa.load(audio_path)
    duration = librosa.get_duration(y=y, sr=sr)

    words = transcript.split()
    wpm = len(words) / (duration / 60) if duration > 0 else 0

    # Silence Detection
    intervals = librosa.effects.split(y, top_db=30)
    silence_durations = []
    prev_end = 0

    for start, end in intervals:
        silence = (start - prev_end) / sr
        if silence > 1.0:
            silence_durations.append(silence)
        prev_end = end

    pause_count = len(silence_durations)
    mean_pause_duration = np.mean(silence_durations) if silence_durations else 0

    # Energy Variation
    rms = librosa.feature.rms(y=y)[0]
    energy_variation = np.var(rms) if len(rms) > 0 else 0

    # Pitch Variation
    pitches, magnitudes = librosa.piptrack(y=y, sr=sr)
    pitch_values = pitches[magnitudes > np.median(magnitudes)]
    pitch_variation = np.var(pitch_values) if len(pitch_values) > 0 else 0

    # Filler Count
    transcript_lower = transcript.lower()

    filler_count = sum(
        len(re.findall(rf"\b{re.escape(f)}\b", transcript_lower))
        for f in FILLERS
    )

    articulation_rate = wpm * 0.85

    return {
        "wpm": float(round(wpm, 2)),
        "articulation_rate": float(round(articulation_rate, 2)),
        "mean_pause_duration": float(round(mean_pause_duration, 2)),
        "pause_count": int(pause_count),
        "pitch_variation": float(round(float(pitch_variation), 2)),
        "energy_variation": float(round(float(energy_variation), 4)),
        "filler_count": int(filler_count)
    }