export const AME_KNOWLEDGE_STATUSES = [
  "CANDIDATE",
  "VALIDATED",
  "UNDER_REVIEW",
  "DEPRECATED",
  "REJECTED",
] as const;

export const AME_LIBRARY_CATEGORIES = [
  "World",
  "Motion",
  "Camera",
  "Character",
  "Lighting",
  "Atmosphere",
  "Story",
] as const;

export type AmeKnowledgeStatus = (typeof AME_KNOWLEDGE_STATUSES)[number];
export type AmeLibraryCategory = (typeof AME_LIBRARY_CATEGORIES)[number];
