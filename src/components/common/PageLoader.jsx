export function PageLoader({ label = 'Loading workspace...', fullScreen = false }) {
  return (
    <div className={`page-loader${fullScreen ? ' is-fullscreen' : ''}`} role="status" aria-live="polite">
      <div className="loader-logo-stage">
        <span
          className="loader-logo-ring"
          role="progressbar"
          aria-label="Loading"
          aria-valuetext={label}
        />
        <div className="loader-logo" aria-hidden="true">
          <img src="/logo-emblem.png" alt="" />
        </div>
      </div>
      <strong className="loader-company-name">UDYVEXA SOLUTIONS</strong>
      <span className="loader-label">{label}</span>
    </div>
  );
}
