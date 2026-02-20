export const ANTHROPIC_MODEL = "claude-3-5-haiku-20241022";

export const GOOGLE_SCOPES = [
  "openid",
  "email",
  "profile",
  "https://www.googleapis.com/auth/classroom.courses.readonly",
  "https://www.googleapis.com/auth/classroom.coursework.me.readonly",
  "https://www.googleapis.com/auth/drive.readonly",
  "https://www.googleapis.com/auth/spreadsheets.readonly",
];

export const VOCAB_SYNC_STALE_MINUTES = 60;

export const LEVEL_ESTIMATION = {
  MIN_ATTEMPTS_FOR_ESTIMATE: 10,
  PROMOTE_THRESHOLD: 0.8,
  DEMOTE_THRESHOLD: 0.4,
  PROMOTE_MIN_ATTEMPTS: 20,
  DECAY_FACTOR: 0.95,
} as const;

export const APP_NAME = "French Tutor";
export const APP_DESCRIPTION = "AI-powered French language study app for DELF B2 preparation";
