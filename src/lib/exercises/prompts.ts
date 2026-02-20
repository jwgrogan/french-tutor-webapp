import type { ExerciseType, CefrLevel } from "@/generated/prisma/client";
import type { ParsedContent } from "@/lib/content/parser";

export function buildExerciseSystemPrompt(
  exerciseType: ExerciseType,
  difficulty: CefrLevel,
): string {
  const base = `You are a French language tutor creating exercises at CEFR ${difficulty} level.
Always respond with valid JSON. Include a "prompt" (the question text), "correctAnswer", and optionally "options" (for multiple choice), "explanation", and "hint".`;

  const typeInstructions: Record<ExerciseType, string> = {
    CONJUGATION: `Create a verb conjugation exercise. Give a verb infinitive, a subject pronoun, and a tense. The student must provide the correct conjugated form.
JSON: {"prompt": "Conjugate 'avoir' with 'nous' in passé composé", "correctAnswer": "nous avons eu", "hint": "auxiliary: avoir", "explanation": "..."}`,

    FILL_IN_BLANK: `Create a fill-in-the-blank sentence. Use ___ for the blank. Provide 4 multiple-choice options.
JSON: {"prompt": "Je ___ au cinéma hier soir.", "options": ["suis allé", "vais aller", "allais", "irai"], "correctAnswer": "suis allé", "explanation": "..."}`,

    ERROR_CORRECTION: `Create a sentence with a grammatical error. The student must identify and correct it.
JSON: {"prompt": "Find and correct the error: 'Je suis allé à le magasin.'", "correctAnswer": "Je suis allé au magasin.", "explanation": "à + le contracts to au"}`,

    READING_COMPREHENSION: `Create a short French passage (3-5 sentences) followed by a comprehension question with 4 options.
JSON: {"prompt": "Read: [passage]\\n\\nQuestion: ...", "options": ["A", "B", "C", "D"], "correctAnswer": "B", "explanation": "..."}`,

    WRITING_PROMPT: `Create a structured writing prompt appropriate for the level. Include a word count target and key elements to include.
JSON: {"prompt": "Écrivez un email à un ami pour...", "correctAnswer": "[sample response]", "explanation": "Key elements: greeting, ..."}`,

    DIALOGUE: `Create a dialogue exchange. Provide a situation and the other speaker's line. The student must respond appropriately.
JSON: {"prompt": "At a café. Waiter: 'Bonjour, qu'est-ce que vous désirez?'", "correctAnswer": "Je voudrais un café, s'il vous plaît.", "explanation": "..."}`,

    VOCAB_DEFINITION: `Create a vocabulary matching exercise. Give a French word and 4 possible English translations.
JSON: {"prompt": "What does 'cependant' mean?", "options": ["however", "sometimes", "always", "therefore"], "correctAnswer": "however", "explanation": "..."}`,

    VOCAB_CONTEXT: `Create a sentence where the student must choose the correct vocabulary word to fit the context.
JSON: {"prompt": "Il fait très chaud, je vais ouvrir la ___.", "options": ["fenêtre", "porte", "clé", "mur"], "correctAnswer": "fenêtre", "explanation": "..."}`,

    PRONUNCIATION: `Create a pronunciation exercise with a French word or phrase to practice.
JSON: {"prompt": "Pronounce: 'Je suis très heureux de vous rencontrer.'", "correctAnswer": "Je suis très heureux de vous rencontrer.", "explanation": "Pay attention to: liaison in 'très heureux', silent final consonants"}`,

    SENTENCE_CONSTRUCTION: `Provide scrambled words that must be arranged into a correct French sentence.
JSON: {"prompt": "Arrange: [mangé / hier / j' / ai / pizza / une]", "correctAnswer": "J'ai mangé une pizza hier.", "explanation": "..."}`,
  };

  return `${base}\n\n${typeInstructions[exerciseType]}`;
}

export function buildExerciseUserPrompt(
  exerciseType: ExerciseType,
  content: ParsedContent | null,
  difficulty: CefrLevel,
): string {
  let contextSection = "";

  if (content) {
    if (content.vocab.length > 0) {
      const vocabList = content.vocab
        .slice(0, 15)
        .map((v) => `${v.french} (${v.english})`)
        .join(", ");
      contextSection += `\nRelevant vocabulary: ${vocabList}`;
    }
    if (content.grammar.length > 0) {
      const grammarList = content.grammar
        .slice(0, 5)
        .map((g) => g.pattern)
        .join(", ");
      contextSection += `\nRelevant grammar: ${grammarList}`;
    }
    if (content.topics.length > 0) {
      contextSection += `\nTopics: ${content.topics.join(", ")}`;
    }
  }

  return `Generate a single ${exerciseType.replace(/_/g, " ").toLowerCase()} exercise at CEFR ${difficulty} level.${contextSection}\n\nReturn only the JSON object.`;
}
