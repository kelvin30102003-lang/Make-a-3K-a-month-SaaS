export default function LoadingSpinner({ label = "Loading page" }: { label?: string }) {
  return <div className="site-loading-indicator" role="status" aria-live="polite">
    <span className="site-spinner" aria-hidden="true" />
    <span>{label}</span>
  </div>;
}
