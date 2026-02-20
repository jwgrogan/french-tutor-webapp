import { generateJSON } from "@/lib/anthropic";

export interface ParsedContent {
  vocab: Array<{
    french: string;
    english: string;
    partOfSpeech: string;
    gender?: string;
    example: string;
  }>;
  grammar: Array<{
    pattern: string;
    explanation: string;
    examples: string[];
  }>;
  topics: string[];
}

const EXTRACTION_SYSTEM_PROMPT = `You are a French language content analyzer. Given educational material, extract:
1. Vocabulary items with French word, English translation, part of speech, gender (for nouns), and an example sentence
2. Grammar patterns with the pattern name, explanation, and example sentences
3. Key topics covered

Return valid JSON matching this structure:
{
  "vocab": [{"french": "", "english": "", "partOfSpeech": "", "gender": "", "example": ""}],
  "grammar": [{"pattern": "", "explanation": "", "examples": [""]}],
  "topics": [""]
}`;

export async function parseContent(rawText: string): Promise<ParsedContent> {
  return generateJSON<ParsedContent>(
    EXTRACTION_SYSTEM_PROMPT,
    `Extract French language learning content from this material:\n\n${rawText.slice(0, 8000)}`,
  );
}
