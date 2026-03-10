from dotenv import load_dotenv
load_dotenv()

import os
from google import genai

print("API KEY:", os.getenv("GEMINI_API_KEY"))

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

response = client.models.generate_content(
    model="gemini-flash-latest",
    contents="Say hello.",
)

print(response.text)