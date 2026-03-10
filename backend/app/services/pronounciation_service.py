# backend/app/services/pronunciation_service.py

import json
import wave
import os
from vosk import Model, KaldiRecognizer
import pronouncing
from Levenshtein import distance


# -----------------------------------------
# LOAD VOSK MODEL (FOR backend/app/models)
# -----------------------------------------

BASE_DIR = os.path.dirname(os.path.dirname(__file__))

MODEL_PATH = os.path.join(BASE_DIR, "models", "vosk-model-small-en-us-0.15")

print("VOSK MODEL PATH:", MODEL_PATH)
print("MODEL EXISTS:", os.path.exists(MODEL_PATH))

if not os.path.exists(MODEL_PATH):
    raise Exception("❌ VOSK MODEL NOT FOUND! Check backend/app/models folder")

vosk_model = Model(MODEL_PATH)


# -----------------------------------------
# TEXT → EXPECTED PHONEMES
# -----------------------------------------

def get_expected_phonemes(transcript):

    words = transcript.lower().split()
    phoneme_sequence = []

    for word in words:
        phones = pronouncing.phones_for_word(word)
        if len(phones) > 0:
            phoneme_sequence.extend(phones[0].split())

    return phoneme_sequence


# -----------------------------------------
# AUDIO → SPOKEN WORDS
# -----------------------------------------

def get_spoken_words(audio_path):

    wf = wave.open(audio_path, "rb")
    rec = KaldiRecognizer(vosk_model, wf.getframerate())

    spoken_text = ""

    while True:

        data = wf.readframes(4000)

        if len(data) == 0:
            break

        if rec.AcceptWaveform(data):
            result = json.loads(rec.Result())
            spoken_text += result.get("text", "") + " "

    final_result = json.loads(rec.FinalResult())
    spoken_text += final_result.get("text", "")

    return spoken_text


# -----------------------------------------
# SPOKEN WORDS → PHONEMES
# -----------------------------------------

def get_spoken_phonemes(spoken_text):

    words = spoken_text.lower().split()
    phoneme_sequence = []

    for word in words:
        phones = pronouncing.phones_for_word(word)
        if len(phones) > 0:
            phoneme_sequence.extend(phones[0].split())

    return phoneme_sequence


# -----------------------------------------
# PHONEME SIMILARITY SCORE
# -----------------------------------------

def calculate_similarity(expected, spoken):

    if len(expected) == 0 or len(spoken) == 0:
        return 0

    exp = "".join(expected)
    spk = "".join(spoken)

    dist = distance(exp, spk)
    score = (1 - dist / max(len(exp), len(spk))) * 100

    return max(0, round(score, 2))


# -----------------------------------------
# MAIN FUNCTION
# -----------------------------------------

def get_pronunciation_score(audio_path, transcript):

    try:

        expected_phonemes = get_expected_phonemes(transcript)
        spoken_text = get_spoken_words(audio_path)
        spoken_phonemes = get_spoken_phonemes(spoken_text)

        score = calculate_similarity(expected_phonemes, spoken_phonemes)

        return score

    except Exception as e:
        print("Pronunciation Error:", e)
        return 0