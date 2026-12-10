export default function LoadingState() {
  return (
    <div className="loading-panel" role="status" aria-live="polite">
      <div className="loading-orbit" aria-hidden="true"><span /></div>
      <div>
        <p className="loading-title">Creating your explanation…</p>
        <p className="loading-copy">Turning the key ideas into something clear.</p>
      </div>
    </div>
  );
}
