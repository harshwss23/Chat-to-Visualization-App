const API = import.meta.env.VITE_API_BASE ?? "http://localhost:8080/api";

export async function postQuestion(userId: string, question: string) {
  const res = await fetch(`${API}/questions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, question })
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<{ questionId: string; answerId: string }>;
}

export async function getQuestions() {
  const res = await fetch(`${API}/questions`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getAnswer(id: string) {
  const res = await fetch(`${API}/answers/${id}`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export function openSSE(onEvent: (type: string, data: any) => void) {
  const es = new EventSource(`${API}/stream`);
  es.addEventListener("question_created", (e) => onEvent("question_created", JSON.parse((e as MessageEvent).data)));
  es.addEventListener("answer_created",   (e) => onEvent("answer_created",   JSON.parse((e as MessageEvent).data)));
  es.addEventListener("heartbeat",        ()  => {});
  return es;
}
