export default function ProgressBar({ progress }) {
  const { done, total, percent } = progress;
  if (total === 0) return <span className="muted">Nothing assigned</span>;

  return (
    <div className="progress">
      <progress value={done} max={total} aria-label="Onboarding progress" />
      <span>
        {done} of {total} done ({percent}%)
      </span>
    </div>
  );
}
