export default function Controls({ playing, onPlay, onPause }: { playing: boolean; onPlay: () => void; onPause: () => void }) {
  return (
    <div className="controls">
      <button onClick={playing ? onPause : onPlay}>{playing ? "Pause" : "Play"}</button>
      <button onClick={onPause}>Stop</button>
    </div>
  );
}
