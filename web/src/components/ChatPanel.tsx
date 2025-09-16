import { useEffect, useState } from "react";
import { getAnswer, getQuestions, openSSE } from "../api";
import type { AnswerPayload, QuestionRow } from "../types";

export default function ChatPanel({ onSelectAnswer }: { onSelectAnswer: (a: AnswerPayload | null) => void }) {
  const [rows, setRows] = useState<QuestionRow[]>([]);
  const [answers, setAnswers] = useState<Record<string, AnswerPayload>>({});

  const load = async () => {
    const list: QuestionRow[] = await getQuestions();
    setRows(list);
    // fetch known answers
    const withAns = list.filter(q => q.answerId);
    for (const q of withAns) {
      if (q.answerId && !answers[q.answerId]) {
        const a = await getAnswer(q.answerId);
        setAnswers(prev => ({ ...prev, [q.answerId!]: a }));
      }
    }
  };

  useEffect(() => {
    load();
    const es = openSSE(async (type, data) => {
      if (type === "question_created") {
        setRows(prev => [...prev, data.question]);
      } else if (type === "answer_created") {
        const { answer, questionId } = data;
        setAnswers(prev => ({ ...prev, [answer.id]: answer }));
        setRows(prev => prev.map(q => (q.id === questionId ? { ...q, answerId: answer.id } : q)));
      }
    });
    return () => es.close();
  }, []);

  return (
    <div className="panel">
      {rows.map(q => {
        const ans = q.answerId ? answers[q.answerId] : null;
        return (
          <div key={q.id} className="qa">
            <div className="q">Q: {q.question}</div>
            <div className="a">
              {ans ? (
                <>
                  <div>🔹 {ans.text}</div>
                  <div style={{ marginTop: 6 }}>
                    <button onClick={() => onSelectAnswer(ans)}>Show Visualization</button>
                  </div>
                </>
              ) : (
                <em>Generating…</em>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
