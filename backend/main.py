from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from services.speech_to_text import transcribe_audio
from services.analytics import get_audio_duration
from services.speech_quality import calculate_speech_quality
from services.voice_classifier import classify_voice
import os

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"

os.makedirs(UPLOAD_DIR, exist_ok=True)


@app.get("/")
def home():
    return {
        "message": "KidSpeak AI Backend Running Successfully"
    }


@app.post("/upload-audio")
async def upload_audio(file: UploadFile = File(...)):

    file_path = os.path.join(
        UPLOAD_DIR,
        file.filename
    )

    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)

    return {
        "filename": file.filename,
        "status": "uploaded successfully"
    }


@app.post("/transcribe")
async def transcribe(file: UploadFile = File(...)):

    file_path = os.path.join(
        UPLOAD_DIR,
        file.filename
    )

    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)

    # Speech to Text
    transcript = transcribe_audio(file_path)

    # Audio Analytics
    duration = get_audio_duration(file_path)

    words = transcript.split()
    word_count = len(words)

    if duration > 0:
        wpm = round((word_count / duration) * 60)
    else:
        wpm = 0

    # Speech Quality Analysis
    speech_analysis = calculate_speech_quality(
        word_count,
        len(transcript)
    )

    # Voice Classification
    voice_analysis = classify_voice(150)

    return {
        "transcript": transcript,
        "word_count": word_count,
        "character_count": len(transcript),
        "duration": duration,
        "wpm": wpm,
        "speech_quality": speech_analysis["quality"],
        "speech_score": speech_analysis["score"],
        "speaker_type": voice_analysis["speaker_type"],
        "confidence": voice_analysis["confidence"]
    }