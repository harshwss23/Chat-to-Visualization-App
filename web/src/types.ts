export type QuestionRow = {
  id: string;
  userId: string;
  question: string;
  answerId?: string;
  createdAt: number;
};

export type Animation =
  | { property: "x" | "y" | "r" | "dx" | "dy" | "rotation" | "opacity"; from: number; to: number; start: number; end: number }
  | { property: "orbit"; centerX: number; centerY: number; radius: number; duration: number; start?: number };

export type Layer =
  | { id: string; type: "circle"; props: { x: number; y: number; r: number; fill?: string; stroke?: string; text?: string }; animations: Animation[] }
  | { id: string; type: "rect"; props: { x: number; y: number; w: number; h: number; fill?: string; stroke?: string }; animations: Animation[] }
  | { id: string; type: "arrow"; props: { x: number; y: number; dx: number; dy: number; color?: string; width?: number }; animations: Animation[] }
  | { id: string; type: "text"; props: { x: number; y: number; value: string; size?: number; color?: string }; animations: Animation[] };

export type VisualizationSpec = {
  id: string;
  duration: number;
  fps: number;
  layers: Layer[];
};

export type AnswerPayload = {
  id: string;
  text: string;
  visualization: VisualizationSpec;
  createdAt: number;
};
