// A label and input together, so clicking the label always selects the input.
export default function Field({ label, hint, ...inputProps }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...inputProps} />
      {hint && <small className="muted">{hint}</small>}
    </label>
  );
}
