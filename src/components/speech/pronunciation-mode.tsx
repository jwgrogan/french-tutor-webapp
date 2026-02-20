"use client";

import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useSpeechRecognition, useSpeechSynthesis, scorePronunciation } from "@/hooks/use-speech";
import { useState, useEffect, useRef } from "react";

interface PronunciationModeProps {
  targetText: string;
  onComplete?: (score: number) => void;
}

export function PronunciationMode({ targetText, onComplete }: PronunciationModeProps) {
  const recognition = useSpeechRecognition("fr-FR");
  const synthesis = useSpeechSynthesis("fr-FR");
  const [result, setResult] = useState<{
    score: number;
    feedback: string;
    transcript: string;
  } | null>(null);
  const scoredTranscriptRef = useRef<string>("");

  // Reset when target text changes
  useEffect(() => {
    setResult(null);
    scoredTranscriptRef.current = "";
  }, [targetText]);

  // Score when transcript arrives (in useEffect, not render body)
  useEffect(() => {
    if (
      recognition.transcript &&
      !recognition.isListening &&
      recognition.transcript !== scoredTranscriptRef.current
    ) {
      scoredTranscriptRef.current = recognition.transcript;
      const scored = scorePronunciation(
        targetText,
        recognition.transcript,
        recognition.confidence,
      );
      setResult(scored);
      onComplete?.(scored.score);
    }
  }, [recognition.transcript, recognition.isListening, recognition.confidence, targetText, onComplete]);

  return (
    <Card className="max-w-lg mx-auto">
      <CardHeader>
        <CardTitle className="text-base">Pronunciation Practice</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-6 bg-muted rounded-lg text-center">
          <p className="text-xl font-medium">{targetText}</p>
        </div>

        <div className="flex gap-2 justify-center">
          <Button
            variant="outline"
            onClick={() => synthesis.speak(targetText)}
            disabled={synthesis.isSpeaking}
          >
            {synthesis.isSpeaking ? "Playing..." : "Listen"}
          </Button>

          {recognition.isSupported ? (
            <Button
              onClick={
                recognition.isListening
                  ? recognition.stopListening
                  : () => {
                      setResult(null);
                      scoredTranscriptRef.current = "";
                      recognition.startListening();
                    }
              }
              variant={recognition.isListening ? "destructive" : "default"}
            >
              {recognition.isListening ? "Stop" : "Speak"}
            </Button>
          ) : (
            <p className="text-sm text-muted-foreground self-center">
              Speech recognition not available in this browser
            </p>
          )}
        </div>

        {result && (
          <div className="space-y-3 p-4 border rounded-lg bg-background">
            <div className="flex justify-between text-sm">
              <span className="font-medium">Score</span>
              <span className="font-bold">{Math.round(result.score * 100)}%</span>
            </div>
            <Progress value={result.score * 100} />
            <p className="text-sm text-muted-foreground">{result.feedback}</p>
            {result.transcript && (
              <p className="text-xs text-muted-foreground">
                Heard: &quot;{result.transcript}&quot;
              </p>
            )}
            <Button
              variant="outline"
              onClick={() => {
                setResult(null);
                scoredTranscriptRef.current = "";
              }}
              className="w-full"
            >
              Try Again
            </Button>
          </div>
        )}

        {recognition.error && (
          <p className="text-sm text-destructive">{recognition.error}</p>
        )}
      </CardContent>
    </Card>
  );
}
