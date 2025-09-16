import type { Answer, Question } from "./types.js";

export const db = {
  questions: new Map<string, Question>(),
  answers: new Map<string, Answer>()
};
