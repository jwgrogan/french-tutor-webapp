import type { ExerciseType, DelfSkill, CefrLevel } from "@/generated/prisma/client";

export interface Exercise {
  type: ExerciseType;
  delfSkill: DelfSkill;
  difficulty: CefrLevel;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  explanation?: string;
  hint?: string;
}

export interface ExerciseGenerateRequest {
  moduleId: string;
  exerciseType: ExerciseType;
  difficulty?: CefrLevel;
}

export interface ExerciseSubmitRequest {
  moduleId: string;
  exerciseType: ExerciseType;
  delfSkill: DelfSkill;
  difficulty: CefrLevel;
  prompt: string;
  correctAnswer: string;
  userAnswer: string;
  options?: string[];
  vocabItemId?: string;
}

export interface ExerciseSubmitResponse {
  isCorrect: boolean;
  score: number;
  feedback: string;
  correctAnswer: string;
}

export interface ExerciseTypeConfig {
  type: ExerciseType;
  label: string;
  description: string;
  delfSkills: DelfSkill[];
  icon: string;
}

export const EXERCISE_TYPE_CONFIGS: ExerciseTypeConfig[] = [
  {
    type: "CONJUGATION",
    label: "Conjugation Drills",
    description: "Practice verb conjugations across tenses",
    delfSkills: ["READING", "WRITING"],
    icon: "PenTool",
  },
  {
    type: "FILL_IN_BLANK",
    label: "Fill in the Blank",
    description: "Complete sentences with the correct word or phrase",
    delfSkills: ["READING", "WRITING"],
    icon: "TextCursorInput",
  },
  {
    type: "ERROR_CORRECTION",
    label: "Error Correction",
    description: "Find and fix grammatical errors",
    delfSkills: ["READING", "WRITING"],
    icon: "CheckCircle",
  },
  {
    type: "READING_COMPREHENSION",
    label: "Reading Comprehension",
    description: "Read passages and answer questions",
    delfSkills: ["READING"],
    icon: "BookOpen",
  },
  {
    type: "WRITING_PROMPT",
    label: "Writing Prompts",
    description: "Write responses to structured prompts",
    delfSkills: ["WRITING"],
    icon: "Edit",
  },
  {
    type: "DIALOGUE",
    label: "Dialogue Practice",
    description: "Practice conversational exchanges",
    delfSkills: ["SPEAKING", "LISTENING"],
    icon: "MessageSquare",
  },
  {
    type: "VOCAB_DEFINITION",
    label: "Vocabulary Definitions",
    description: "Match words with their meanings",
    delfSkills: ["READING"],
    icon: "BookA",
  },
  {
    type: "VOCAB_CONTEXT",
    label: "Vocabulary in Context",
    description: "Use vocabulary words in appropriate contexts",
    delfSkills: ["READING", "WRITING"],
    icon: "Languages",
  },
  {
    type: "PRONUNCIATION",
    label: "Pronunciation",
    description: "Practice speaking words and phrases aloud",
    delfSkills: ["SPEAKING"],
    icon: "Mic",
  },
  {
    type: "SENTENCE_CONSTRUCTION",
    label: "Sentence Construction",
    description: "Build sentences from given elements",
    delfSkills: ["WRITING"],
    icon: "Layers",
  },
];
