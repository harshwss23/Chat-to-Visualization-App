import { Router, Request, Response } from "express";
import { nanoid } from "nanoid";
import { db } from "./store.js";
import { hub } from "./sse.js";
import { generateAnswer } from "./llm.js";
import type { Answer, Question } from "./types.js";

export const router = Router();

/** POST /api/questions */
router.post("/questions", async (req: Request, res: Response) => {
  const { userId, question } = req.body ?? {};
  if (!userId || !question) return res.status(400).json({ error: "userId and question are required" });

  const q: Question = {
    id: `q_${nanoid(6)}`,
    userId,
    question,
    createdAt: Date.now()
  };
  db.questions.set(q.id, q);

  // Notify via SSE: question_created
  hub.broadcast("question_created", { question: q });

  // Generate answer (stub/LLM)
  const a: Answer = await generateAnswer(question);
  db.answers.set(a.id, a);

  // Link answer to question
  q.answerId = a.id;
  db.questions.set(q.id, q);

  // Notify via SSE: answer_created
  hub.broadcast("answer_created", { answer: a, questionId: q.id });

  return res.json({ questionId: q.id, answerId: a.id });
});

/** GET /api/questions */
router.get("/questions", (req: Request, res: Response) => {
  const list = Array.from(db.questions.values()).sort((a, b) => a.createdAt - b.createdAt);
  res.json(list);
});

/** GET /api/answers/:id */
router.get("/answers/:id", (req: Request, res: Response) => {
  const ans = db.answers.get(req.params.id);
  if (!ans) return res.status(404).json({ error: "Not found" });
  res.json(ans);
});

/** GET /api/stream (SSE) */
router.get("/stream", (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();
  const id = nanoid(6);
  hub.addClient(id, res);

  // Optional: initial heartbeat
  const ping = setInterval(() => res.write(`event: heartbeat\ndata: {}\n\n`), 15000);

  req.on("close", () => {
    clearInterval(ping);
    hub.removeClient(id);
  });
});

