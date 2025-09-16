import { nanoid } from "nanoid";
import type { VisualizationSpec } from "./types.js";

/** 
 * Deterministic stub. Later, replace `generateAnswer` internals with calls to OpenAI/Ollama/HF.
 * Keep the same return shape.
 */
function cannedExample(question: string) {
  const q = question.toLowerCase();
  if (q.includes("solar")) {
    return {
      text: "The Solar System has the Sun at the center and planets orbiting due to gravity.",
      vis: {
        id: "vis_solar",
        duration: 6000,
        fps: 30,
        layers: [
          { id: "sun", type: "circle", props: { x: 300, y: 300, r: 40, fill: "#f39c12" }, animations: [] },
          { id: "earth", type: "circle", props: { x: 200, y: 300, r: 15, fill: "#3498db" },
            animations: [{ property: "orbit", centerX: 300, centerY: 300, radius: 100, duration: 6000 }]
          }
        ]
      } as VisualizationSpec
    };
  }
  if (q.includes("newton") && q.includes("first")) {
    return {
      text: "Newton’s First Law: a body stays at rest or uniform straight-line motion unless acted on by a net external force.",
      vis: {
        id: "vis_n1",
        duration: 4000,
        fps: 30,
        layers: [
          { id: "ball1", type: "circle", props: { x: 100, y: 200, r: 20, fill: "#3498db" },
            animations: [{ property: "x", from: 100, to: 400, start: 0, end: 3000 }]
          },
          { id: "arrow1", type: "arrow", props: { x: 90, y: 200, dx: 30, dy: 0, color: "#e74c3c" }, animations: [] }
        ]
      } as VisualizationSpec
    };
  }
  if (q.includes("photosynthesis")) {
    return {
      text: "Photosynthesis converts light energy to chemical energy: CO₂ + H₂O → glucose + O₂ (in plants, algae, some bacteria).",
      vis: {
        id: "vis_photo",
        duration: 5000,
        fps: 30,
        layers: [
          { id: "leaf", type: "rect", props: { x: 140, y: 180, w: 320, h: 160, fill: "#27ae60" }, animations: [] },
          { id: "sun", type: "circle", props: { x: 80, y: 80, r: 30, fill: "#f1c40f" }, animations: [] },
          { id: "light", type: "arrow", props: { x: 110, y: 90, dx: 100, dy: 60, color: "#f39c12" },
            animations: [{ property: "opacity", from: 0.2, to: 1, start: 0, end: 1500 }]
          },
          { id: "text1", type: "text", props: { x: 160, y: 220, value: "CO₂ + H₂O → C₆H₁₂O₆ + O₂", size: 18, color: "#ffffff" }, animations: [] }
        ]
      } as VisualizationSpec
    };
  }
  // Default template
  return {
    text: `Here’s a concise explanation of “${question}”, followed by a simple animation.`,
    vis: {
      id: "vis_generic",
      duration: 4000,
      fps: 30,
      layers: [
        { id: "title", type: "text", props: { x: 60, y: 60, value: question, size: 16, color: "#333" }, animations: [] },
        { id: "dot", type: "circle", props: { x: 100, y: 140, r: 12, fill: "#8e44ad" },
          animations: [{ property: "x", from: 100, to: 420, start: 200, end: 3600 }]
        }
      ]
    } as VisualizationSpec
  };
}

export async function generateAnswer(question: string) {
  // If you want OpenAI, you could do it here (pseudo):
  // const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  // const completion = await openai.responses.create({ ...prompting that returns both text + JSON... });

  const out = cannedExample(question);
  return {
    id: `a_${nanoid(6)}`,
    text: out.text,
    visualization: out.vis,
    createdAt: Date.now()
  };
}
