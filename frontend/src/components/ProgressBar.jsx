function ProgressBar({ progress = 0 }) {
  const safeProgress = Math.min(
    100,
    Math.max(0, progress)
  );

  return (
    <div className="progress-container">
      <div
        className="progress-fill"
        style={{ width: `${safeProgress}%` }}
      />

      <span>{safeProgress}%</span>
    </div>
  );
}

export default ProgressBar;