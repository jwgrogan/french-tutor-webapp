"use client";

import { useState, useCallback, useEffect, useRef } from "react";

interface SpeechRecognitionResult {
  transcript: string;
  confidence: number;
}

export function useSpeechRecognition(lang: string = "fr-FR") {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [confidence, setConfidence] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    setIsSupported(!!SpeechRecognitionCtor);

    if (SpeechRecognitionCtor) {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = lang;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        const result = event.results[0][0];
        setTranscript(result.transcript);
        setConfidence(result.confidence);
        setIsListening(false);
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onerror = (event: any) => {
        setError(`Speech recognition error: ${event.error}`);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, [lang]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current) {
      setError("Speech recognition not supported");
      return;
    }
    setTranscript("");
    setConfidence(0);
    setError(null);
    setIsListening(true);
    recognitionRef.current.start();
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  return {
    isListening,
    transcript,
    confidence,
    error,
    isSupported,
    startListening,
    stopListening,
  };
}

export function useSpeechSynthesis(lang: string = "fr-FR") {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    setIsSupported(typeof window !== "undefined" && "speechSynthesis" in window);
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (!isSupported) return;

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.9;

      // Try to find a French voice
      const voices = window.speechSynthesis.getVoices();
      const frenchVoice = voices.find((v) => v.lang.startsWith("fr"));
      if (frenchVoice) utterance.voice = frenchVoice;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    },
    [isSupported, lang],
  );

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  return { isSpeaking, isSupported, speak, stop };
}

// Pronunciation scoring via transcript comparison
export function scorePronunciation(
  target: string,
  spoken: string,
  confidence: number,
): SpeechRecognitionResult & { score: number; feedback: string } {
  const normalizedTarget = target.toLowerCase().trim();
  const normalizedSpoken = spoken.toLowerCase().trim();

  if (normalizedSpoken === normalizedTarget) {
    return {
      transcript: spoken,
      confidence,
      score: Math.max(confidence, 0.9),
      feedback: "Excellent pronunciation!",
    };
  }

  // Simple word-level comparison
  const targetWords = normalizedTarget.split(/\s+/);
  const spokenWords = normalizedSpoken.split(/\s+/);
  let matches = 0;
  for (const tw of targetWords) {
    if (spokenWords.includes(tw)) matches++;
  }

  const wordScore = targetWords.length > 0 ? matches / targetWords.length : 0;
  const combinedScore = wordScore * 0.7 + confidence * 0.3;

  let feedback: string;
  if (combinedScore >= 0.8) feedback = "Very good! Minor differences detected.";
  else if (combinedScore >= 0.5) feedback = "Good attempt. Try to pronounce each word more clearly.";
  else feedback = "Keep practicing. Listen to the correct pronunciation and try again.";

  return { transcript: spoken, confidence, score: combinedScore, feedback };
}

