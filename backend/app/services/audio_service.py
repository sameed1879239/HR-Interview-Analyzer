import subprocess
import os

def extract_audio(video_path):
    # Use splitext to handle any video format (.mp4, .webm, .mov, .avi)
    base, _ = os.path.splitext(video_path)
    audio_path = base + "_audio.wav"

    command = [
        "ffmpeg",
        "-i", video_path,
        "-ar", "16000",
        "-ac", "1",
        "-y",
        audio_path
    ]

    subprocess.run(command, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    return audio_path