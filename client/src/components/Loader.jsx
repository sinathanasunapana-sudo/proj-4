export default function Loader({ label = 'Loading content...', inline = false }) {
  if (inline) {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <span className="spinner spinner-sm" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <div className="loader-wrap" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
