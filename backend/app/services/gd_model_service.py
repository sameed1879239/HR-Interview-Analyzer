import os
import requests
import uuid
import base64
import urllib.parse
from dotenv import load_dotenv
import google.generativeai as genai
import random

load_dotenv()

# Configure Gemini
api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

class GDModelService:
    def __init__(self):
        self.is_loaded = False
        self.gemini_model = None
        self.openrouter_api_key = os.getenv("OPENROUTER_API_KEY")
        self.use_gemini_next = True # toggle to balance load
        
        # Ensure images directory exists
        self.images_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "frontend", "public", "images")
        if not os.path.exists(self.images_dir):
            os.makedirs(self.images_dir, exist_ok=True)

    def load_models(self):
        if self.is_loaded:
            return

        print("Initializing GD Text Model (Gemini/OpenRouter)...")
        try:
            self.gemini_model = genai.GenerativeModel("gemini-2.5-flash")
            self.is_loaded = True
            print("✅ GD Text Models Initialized Successfully. (Image Generation is API-based)")
        except Exception as e:
            print(f"Failed to initialize Gemini: {e}")

    def generate_image_base64(self, prompt: str) -> str:
        try:
            seed = random.randint(1, 100000)
            encoded_prompt = urllib.parse.quote(prompt)
            url = f"https://image.pollinations.ai/prompt/{encoded_prompt}?nologo=true&seed={seed}&width=1024&height=512"
            return url
        except Exception as e:
            print(f"Error generating image url: {e}")
            return ""

    def _generate_with_gemini(self, system_prompt: str, user_prompt: str) -> str:
        if not self.gemini_model:
            return "Gemini model not initialized."
            
        try:
            print("Using Gemini for GD generation...")
            prompt = f"{system_prompt}\n\nUser: {user_prompt}"
            response = self.gemini_model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            print(f"Gemini generation error: {e}")
            # Fallback to OpenRouter if Gemini fails
            print("Falling back to OpenRouter...")
            return self._generate_with_openrouter(system_prompt, user_prompt)

    def _generate_with_openrouter(self, system_prompt: str, user_prompt: str) -> str:
        if not self.openrouter_api_key:
            return "OpenRouter API key not configured."
            
        try:
            print("Using OpenRouter for GD generation...")
            response = requests.post(
                url="https://openrouter.ai/api/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.openrouter_api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "meta-llama/llama-3.3-70b-instruct:free", # Using a reliable free model
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ]
                },
                timeout=30
            )
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"].strip()
        except Exception as e:
            print(f"OpenRouter generation error: {e}")
            return "I apologize, but I am having trouble generating a response right now."

    def generate_text(self, messages: list) -> str:
        system_prompt = ""
        user_prompt = ""
        
        for msg in messages:
            if msg["role"] == "system":
                system_prompt += msg["content"] + "\n"
            else:
                user_prompt += msg["content"] + "\n"

        # Alternate between APIs to save quota
        use_gemini = self.use_gemini_next
        self.use_gemini_next = not self.use_gemini_next # Flip for next time

        if use_gemini:
            return self._generate_with_gemini(system_prompt, user_prompt)
        else:
            return self._generate_with_openrouter(system_prompt, user_prompt)

# Singleton instance
gd_service = GDModelService()

