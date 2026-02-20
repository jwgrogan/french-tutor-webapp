"use client";

import { useState } from "react";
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

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMessage: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      // TODO: Implement conversation API endpoint
      const mockResponse = `C'est une bonne r\u00e9ponse ! Continuons la conversation sur ${topic || "ce sujet"}.`;
      const assistantMessage: Message = { role: "assistant", content: mockResponse };
      setMessages((prev) => [...prev, assistantMessage]);
      synthesis.speak(mockResponse);
    } finally {
      setIsLoading(false);
    }
  };

  // Use speech recognition transcript
  if (recognition.transcript && !recognition.isListening) {
    sendMessage(recognition.transcript);
  }

  return (
    <Card className="max-w-lg mx-auto">
      <CardHeader>
        <CardTitle className="text-base">
          Conversation {topic ? `- ${topic}` : ""}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="h-64 overflow-y-auto space-y-2 p-2 border rounded-lg">
          {messages.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">
              Start a conversation in French!
            </p>
          )}
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`p-2 rounded-lg text-sm ${
                msg.role === "user"
                  ? "bg-primary/10 ml-8"
                  : "bg-muted mr-8"
              }`}
            >
              {msg.content}
            </div>
          ))}
          {isLoading && (
            <div className="bg-muted mr-8 p-2 rounded-lg text-sm animate-pulse">
              Typing...
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type in French..."
            onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
          />
          {recognition.isSupported && (
            <Button
              variant="outline"
              onClick={
                recognition.isListening
                  ? recognition.stopListening
                  : recognition.startListening
              }
              size="icon"
            >
              {recognition.isListening ? "..." : "Mic"}
            </Button>
          )}
          <Button onClick={() => sendMessage(input)} disabled={!input.trim()}>
            Send
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
