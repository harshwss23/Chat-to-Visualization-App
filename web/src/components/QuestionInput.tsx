import { useState } from "react";
import { postQuestion } from "../api";

export default function QuestionInput({ onSubmit }: { onSubmit?: () => void }) {
  const [value, setValue] = useState("");

  const send = async () => {
    const q = value.trim();
    if (!q) return;
    await postQuestion("u1", q);
    setValue("");
    onSubmit?.();
  };

  return (
    <div style={{ padding: 12, borderTop: "1px solid #eee", display:"flex", gap:8 }}>
      <input
        placeholder="Ask a concept… e.g., Explain Newton’s First Law of Motion"
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={e => (e.key === "Enter" ? send() : null)}
        style={{ flex: 1, padding: 10, borderRadius: 8, border: "1px solid #ddd" }}
      />
      <button onClick={send}>Send</button>
    </div>
  );
}
