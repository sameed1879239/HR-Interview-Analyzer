import os
import uuid

UPLOAD_DIR = "uploads"

async def save_uploaded_file(file):
    os.makedirs(UPLOAD_DIR, exist_ok=True)

    # Get extension safely
    original_filename = file.filename
    extension = os.path.splitext(original_filename)[1] if original_filename else ".webm"

    # Generate unique filename
    unique_filename = f"{uuid.uuid4().hex}{extension}"

    file_path = os.path.join(UPLOAD_DIR, unique_filename)

    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    return file_path