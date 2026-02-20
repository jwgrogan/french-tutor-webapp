"use client";

import { useState } from "react";
import { PronunciationMode } from "@/components/speech/pronunciation-mode";
import { ConversationMode } from "@/components/speech/conversation-mode";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

type Mode = "select" | "pronunciation" | "conversation";

const SAMPLE_PHRASES = [
  "Bonjour, comment allez-vous ?",
  "Je voudrais un café, s'il vous plaît.",
  "Pouvez-vous m'aider, s'il vous plaît ?",
  "Je ne comprends pas.",
  "Excusez-moi, où est la gare ?",
  "Il fait beau aujourd'hui.",
  "Je suis étudiant en français.",
  "Qu'est-ce que vous recommandez ?",
  "Je voudrais réserver une table pour deux.",
  "Pourriez-vous répéter plus lentement ?",
  "Quel temps fait-il demain ?",
  "J'aimerais visiter le musée d'Orsay.",
];

const CONVERSATION_TOPICS = [
  { label: "Daily Life", topic: "daily routines and everyday activities" },
  { label: "At the Restaurant", topic: "ordering food at a French restaurant" },
  { label: "Travel", topic: "travel plans and visiting places in France" },
  { label: "Hobbies", topic: "hobbies, sports, and leisure activities" },
  { label: "Work & School", topic: "work, studies, and career goals" },
  { label: "Free Practice", topic: "any topic the student chooses" },
];

export default function SpeakPage() {
  const [mode, setMode] = useState<Mode>("select");
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [conversationTopic, setConversationTopic] = useState(CONVERSATION_TOPICS[0]);

  if (mode === "pronunciation") {
    return (
      <div className="space-y-4">
        <Button variant="ghost" onClick={() => setMode("select")}>
          ← Back
        </Button>
        <div className="text-center mb-2">
          <Badge variant="secondary">
            Phrase {phraseIndex + 1} of {SAMPLE_PHRASES.length}
          </Badge>
        </div>
        <PronunciationMode
          targetText={SAMPLE_PHRASES[phraseIndex]}
          onComplete={() => {
            setPhraseIndex((i) => (i + 1) % SAMPLE_PHRASES.length);
          }}
        />
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPhraseIndex((i) => (i - 1 + SAMPLE_PHRASES.length) % SAMPLE_PHRASES.length)}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPhraseIndex((i) => (i + 1) % SAMPLE_PHRASES.length)}
          >
            Skip
          </Button>
        </div>
      </div>
    );
  }

  if (mode === "conversation") {
    return (
      <div className="space-y-4">
        <Button variant="ghost" onClick={() => setMode("select")}>
          ← Back
        </Button>
        <ConversationMode moduleId="" topic={conversationTopic.topic} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Speaking Practice</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card
          className="cursor-pointer hover:shadow-md transition-shadow active:scale-[0.98]"
          onClick={() => setMode("pronunciation")}
        >
          <CardHeader>
            <CardTitle className="text-lg">Pronunciation</CardTitle>
            <CardDescription>
              Practice speaking French words and phrases. Get instant feedback on your pronunciation.
            </CardDescription>
            <Badge variant="outline" className="w-fit mt-2">SPEAKING</Badge>
          </CardHeader>
        </Card>

        <Card className="space-y-0">
          <CardHeader>
            <CardTitle className="text-lg">Conversation</CardTitle>
            <CardDescription>
              Have a back-and-forth dialogue in French. Choose a topic to get started.
            </CardDescription>
            <div className="flex gap-1 mt-2 flex-wrap">
              <Badge variant="outline">SPEAKING</Badge>
              <Badge variant="outline">LISTENING</Badge>
            </div>
          </CardHeader>
          <div className="px-6 pb-6">
            <div className="grid grid-cols-2 gap-2">
              {CONVERSATION_TOPICS.map((ct) => (
                <Button
                  key={ct.label}
                  variant="outline"
                  size="sm"
                  className="text-xs h-auto py-2"
                  onClick={() => {
                    setConversationTopic(ct);
                    setMode("conversation");
                  }}
                >
                  {ct.label}
                </Button>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
