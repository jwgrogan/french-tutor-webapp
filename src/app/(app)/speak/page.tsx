"use client";

import { useState } from "react";
import { PronunciationMode } from "@/components/speech/pronunciation-mode";
import { ConversationMode } from "@/components/speech/conversation-mode";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

type Mode = "select" | "pronunciation" | "conversation";

const SAMPLE_PHRASES = [
  "Bonjour, comment allez-vous ?",
  "Je voudrais un caf\u00e9, s'il vous pla\u00eet.",
  "Pouvez-vous m'aider, s'il vous pla\u00eet ?",
  "Je ne comprends pas.",
  "Excusez-moi, o\u00f9 est la gare ?",
  "Il fait beau aujourd'hui.",
  "Je suis \u00e9tudiant en fran\u00e7ais.",
  "Qu'est-ce que vous recommandez ?",
];

export default function SpeakPage() {
  const [mode, setMode] = useState<Mode>("select");
  const [phraseIndex, setPhraseIndex] = useState(0);

  if (mode === "pronunciation") {
    return (
      <div className="space-y-4">
        <Button variant="ghost" onClick={() => setMode("select")}>
          Back
        </Button>
        <PronunciationMode
          targetText={SAMPLE_PHRASES[phraseIndex]}
          onComplete={() => {
            setPhraseIndex((i) => (i + 1) % SAMPLE_PHRASES.length);
          }}
        />
      </div>
    );
  }

  if (mode === "conversation") {
    return (
      <div className="space-y-4">
        <Button variant="ghost" onClick={() => setMode("select")}>
          Back
        </Button>
        <ConversationMode moduleId="" topic="daily conversation" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Speaking Practice</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card
          className="cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => setMode("pronunciation")}
        >
          <CardHeader>
            <CardTitle className="text-lg">Pronunciation</CardTitle>
            <CardDescription>
              Practice speaking French words and phrases. Get instant feedback on your pronunciation.
            </CardDescription>
          </CardHeader>
        </Card>

        <Card
          className="cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => setMode("conversation")}
        >
          <CardHeader>
            <CardTitle className="text-lg">Conversation</CardTitle>
            <CardDescription>
              Have a back-and-forth dialogue in French. Practice real conversational exchanges.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
