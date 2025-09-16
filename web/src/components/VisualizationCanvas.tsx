import { useEffect, useRef, useState } from "react";
import type { AnswerPayload, Layer, VisualizationSpec } from "../types";

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }

function drawArrow(ctx: CanvasRenderingContext2D, x: number, y: number, dx: number, dy: number, color?: string, width?: number) {
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  const tipX = x + dx, tipY = y + dy;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(tipX, tipY);
  ctx.strokeStyle = color || "#333";
  ctx.lineWidth = width || 2;
  ctx.stroke();
  // head
  const head = 8;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.lineTo(tipX - ux * head - uy * head * 0.6, tipY - uy * head + ux * head * 0.6);
  ctx.lineTo(tipX - ux * head + uy * head * 0.6, tipY - uy * head - ux * head * 0.6);
  ctx.closePath();
  ctx.fillStyle = color || "#333";
  ctx.fill();
  ctx.restore();
}

function applyAnimations(layer: Layer, tMs: number) {
  const p: any = { ...layer.props };
  for (const anim of layer.animations ?? []) {
    if (anim.property === "orbit") {
      const start = ("start" in anim && anim.start !== undefined) ? anim.start : 0;
      const span = anim.duration;
      const rel = Math.max(0, Math.min(1, (tMs - start) / span));
      const angle = rel * Math.PI * 2;
      p.x = anim.centerX + anim.radius * Math.cos(angle);
      p.y = anim.centerY + anim.radius * Math.sin(angle);
      continue;
    }
    const { start, end } = anim as any;
    const rel = Math.max(0, Math.min(1, (tMs - start) / (end - start)));
    p[anim.property] = lerp((anim as any).from, (anim as any).to, rel);
  }
  return p;
}

export default function VisualizationCanvas({ answer }: { answer: AnswerPayload | null }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [lastFrame, setLastFrame] = useState<number>(0);

  const spec: VisualizationSpec | null = answer?.visualization ?? null;

  useEffect(() => {
    setPlaying(false);
    setStartTime(null);
    setLastFrame(0);
  }, [spec?.id]);

  useEffect(() => {
    if (!playing || !spec) return;
    let raf = 0;

    const loop = (ts: number) => {
      if (startTime === null) setStartTime(ts);
      const elapsed = ts - (startTime ?? ts);
      setLastFrame(elapsed);
      render(elapsed);
      if (elapsed <= spec.duration) raf = requestAnimationFrame(loop);
      else setPlaying(false);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, spec?.id, startTime]);

  function render(tMs: number) {
    const canvas = canvasRef.current;
    if (!canvas || !spec) return;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const layer of spec.layers) {
      const p: any = applyAnimations(layer, tMs);
      ctx.globalAlpha = p.opacity !== undefined ? Math.max(0, Math.min(1, p.opacity)) : 1;

      if (layer.type === "circle") {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        if (p.fill) { ctx.fillStyle = p.fill; ctx.fill(); }
        if (p.stroke) { ctx.strokeStyle = p.stroke; ctx.stroke(); }
      } else if (layer.type === "rect") {
        if (p.fill) { ctx.fillStyle = p.fill; ctx.fillRect(p.x, p.y, p.w, p.h); }
        if (p.stroke) { ctx.strokeStyle = p.stroke; ctx.strokeRect(p.x, p.y, p.w, p.h); }
      } else if (layer.type === "arrow") {
        drawArrow(ctx, p.x, p.y, p.dx, p.dy, p.color, p.width);
      } else if (layer.type === "text") {
        ctx.font = `${p.size ?? 16}px system-ui, -apple-system, sans-serif`;
        ctx.fillStyle = p.color ?? "#222";
        ctx.fillText(p.value, p.x, p.y);
      }
      ctx.globalAlpha = 1;
    }
  }

  return (
    <div className="panel" style={{ flex: 1 }}>
      <div style={{ marginBottom: 8, color: "#555" }}>
        {answer ? <span>Showing: <strong>{answer.id}</strong> — {answer.text}</span> : <em>Select an answer to preview</em>}
      </div>
      <canvas ref={canvasRef} width={640} height={480} />
      <div className="controls">
        <button onClick={() => { setPlaying(true); setStartTime(performance.now() - lastFrame); }}>Play</button>
        <button onClick={() => setPlaying(false)}>Pause</button>
        <button onClick={() => { setPlaying(false); setStartTime(null); setLastFrame(0); }}>Stop</button>
      </div>
    </div>
  );
}
