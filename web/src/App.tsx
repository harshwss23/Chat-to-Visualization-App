import { useState } from "react";
import QuestionInput from "./components/QuestionInput";
import ChatPanel from "./components/ChatPanel";
import VisualizationCanvas from "./components/VisualizationCanvas";
import type { AnswerPayload } from "./types";

export default function App() {
  const [current, setCurrent] = useState<AnswerPayload | null>(null);

  return (
    <div className="app">
      <div className="left">
        <header>Visualization</header>
        <VisualizationCanvas answer={current} />
      </div>
      <div className="right">
        <header>Chat</header>
        <ChatPanel onSelectAnswer={setCurrent} />
        <QuestionInput />
      </div>
    </div>
  );
}
