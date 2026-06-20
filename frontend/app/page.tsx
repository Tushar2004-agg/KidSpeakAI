"use client";

import { useState, useRef } from "react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [transcript, setTranscript] = useState("");
  const [wordCount, setWordCount] = useState(0);
  const [characterCount, setCharacterCount] = useState(0);
  const [duration, setDuration] = useState(0);
  const [wpm, setWpm] = useState(0);
  const [speechQuality, setSpeechQuality] = useState("");
  const [speechScore, setSpeechScore] = useState(0);
  const [speakerType, setSpeakerType] = useState("");
  const [confidence, setConfidence] = useState(0);
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      const mediaRecorder = new MediaRecorder(stream);

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.start();
      setRecording(true);
    } catch (error) {
      console.error(error);
      alert("Microphone access denied");
    }
  };

  const stopRecording = () => {
    if (!mediaRecorderRef.current) return;

    mediaRecorderRef.current.stop();

    mediaRecorderRef.current.onstop = () => {
      const audioBlob = new Blob(audioChunksRef.current, {
        type: "audio/webm",
      });

      const audioFile = new File([audioBlob], "recording.webm", {
        type: "audio/webm",
      });

      setFile(audioFile);
    };

    setRecording(false);
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Please select or record an audio file");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://127.0.0.1:8000/transcribe", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      setTranscript(data.transcript);
      setWordCount(data.word_count);
      setCharacterCount(data.character_count);
      setDuration(data.duration);
      setWpm(data.wpm);
      setSpeechQuality(data.speech_quality);
      setSpeechScore(data.speech_score);
      setSpeakerType(data.speaker_type);
      setConfidence(data.confidence);
    } catch (error) {
      console.error(error);
      alert("Error while transcribing");
    }

    setLoading(false);
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-10">
      <h1 className="text-4xl font-bold">KidSpeak AI 🎤</h1>

      <input
        type="file"
        accept=".wav,.mp3,.m4a,.webm"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
      />

      <div className="flex gap-4">
        <button
          onClick={startRecording}
          disabled={recording}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          Start Recording
        </button>

        <button
          onClick={stopRecording}
          disabled={!recording}
          className="bg-red-600 text-white px-4 py-2 rounded"
        >
          Stop Recording
        </button>
      </div>

      <button
        onClick={handleUpload}
        className="bg-black text-white px-5 py-2 rounded"
      >
        {loading ? "Processing..." : "Upload & Transcribe"}
      </button>

      {file && (
        <p className="text-sm text-gray-400">Selected File: {file.name}</p>
      )}

      {transcript && (
        <div className="grid grid-cols-2 md:grid-cols-8 gap-4">
          <div className="border rounded p-4 text-center">
            <h3 className="font-bold">Words</h3>
            <p className="text-2xl">{wordCount}</p>
          </div>

          <div className="border rounded p-4 text-center">
            <h3 className="font-bold">Characters</h3>
            <p className="text-2xl">{characterCount}</p>
          </div>

          <div className="border rounded p-4 text-center">
            <h3 className="font-bold">Duration</h3>
            <p className="text-2xl">{duration}s</p>
          </div>

          <div className="border rounded p-4 text-center">
            <h3 className="font-bold">WPM</h3>
            <p className="text-2xl">{wpm}</p>
          </div>

          <div className="border rounded p-4 text-center">
            <h3 className="font-bold">Quality</h3>
            <p className="text-2xl">{speechQuality}</p>
          </div>

          <div className="border rounded p-4 text-center">
            <h3 className="font-bold">Score</h3>
            <p className="text-2xl">{speechScore}</p>
          </div>

          <div className="border rounded p-4 text-center">
            <h3 className="font-bold">Speaker</h3>
            <p className="text-2xl">{speakerType}</p>
          </div>

          <div className="border rounded p-4 text-center">
            <h3 className="font-bold">Confidence</h3>
            <p className="text-2xl">{confidence}%</p>
          </div>
        </div>
      )}

      {transcript && (
        <div className="border rounded p-4 w-full max-w-3xl">
          <h2 className="font-bold mb-2">Transcript</h2>

          <p>{transcript}</p>
        </div>
      )}
    </main>
  );
}
