"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useSpeechRecognition, useSpeechSynthesis } from "@/hooks/use-speech";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ConversationModeProps {
  moduleId: string;
  topic?: string;
}

export function ConversationMode({ moduleId, topic }: ConversationModeProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const recognition = useSpeechRecognition("fr-FR");
  const synthesis = useSpeechSynthesis("fr-FR");
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastTranscriptRef = useRef<string>("");

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  // Handle speech recognition result in useEffect (not during render)
  useEffect(() => {
    if (
      recognition.transcript &&
      !recognition.isListening &&
      recognition.transcript !== lastTranscriptRef.current
    ) {
      lastTranscriptRef.current = recognition.transcript;
      handleSendMessage(recognition.transcript);
    }
  }, [recognition.transcript, recognition.isListening]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/conversation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: messages,
          topic,
          moduleId,
        }),
      });

      if (!res.ok) throw new Error("Failed to get response");

      const data = await res.json();
      const assistantMessage: Message = { role: "assistant", content: data.reply };
      setMessages((prev) => [...prev, assistantMessage]);
      synthesis.speak(data.reply);
    } catch {
      const errorMessage: Message = {
        role: "assistant",
        content: "Désolé, une erreur s'est produite. Réessayons.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="max-w-lg mx-auto">
      <CardHeader>
        <CardTitle className="text-base">
          Conversation {topic ? `— ${topic}` : ""}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          ref={scrollRef}
          className="h-72 overflow-y-auto space-y-2 p-3 border rounded-lg bg-muted/30"
        >
          {messages.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">
              Start a conversation in French! Say &quot;Bonjour&quot; to begin.
            </p>
          )}
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`p-3 rounded-lg text-sm max-w-[85%] ${
                msg.role === "user"
                  ? "bg-primary/10 ml-auto text-right"
                  : "bg-background border mr-auto"
              }`}
            >
              <p className="text-xs text-muted-foreground mb-1">
                {msg.role === "user" ? "You" : "Tuteur"}
              </p>
              {msg.content}
            </div>
          ))}
          {isLoading && (
            <div className="bg-background border mr-auto p-3 rounded-lg text-sm max-w-[85%]">
              <p className="text-xs text-muted-foreground mb-1">Tuteur</p>
              <span className="animate-pulse">En train d&apos;écrire...</span>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Écrivez en français..."
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage(input);
              }
            }}
            disabled={isLoading}
          />
          {recognition.isSupported && (
            <Button
              variant={recognition.isListening ? "destructive" : "outline"}
              onClick={
                recognition.isListening
                  ? recognition.stopListening
                  : recognition.startListening
              }
              size="icon"
              disabled={isLoading}
              title={recognition.isListening ? "Stop recording" : "Speak"}
            >
              {recognition.isListening ? "..." : "🎤"}
            </Button>
          )}
          <Button
            onClick={() => handleSendMessage(input)}
            disabled={!input.trim() || isLoading}
          >
            Send
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
