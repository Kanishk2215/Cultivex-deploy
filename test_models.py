import google.generativeai as genai
import os

key = 'AIzaSyBHBWe68ycFzM2vW7LDM3BYwYwDFhee_xs'
genai.configure(api_key=key)

model_names = [
    'gemini-1.5-flash-latest',
    'gemini-1.5-pro-latest',
    'gemini-pro',
    'gemini-flash-latest',
    'gemini-2.0-flash',
    'gemini-1.5-flash',
]

print("Starting model tests...")
for name in model_names:
    try:
        model = genai.GenerativeModel(name)
        response = model.generate_content("hi")
        print(f"✅ {name}: {response.text.strip()[:20]}...")
    except Exception as e:
        print(f"❌ {name}: {str(e)[:100]}")
