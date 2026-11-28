export default function Field({ label, hint, ...props }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <input {...props} />
      {hint && <small className="field-hint">{hint}</small>}
    </label>
  );
}
