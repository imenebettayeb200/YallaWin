/*
 * FormInput — label + input (+ "• Verified" on the right, hint or error under it).
 * Every other prop (type, placeholder, maxLength, readOnly...) goes to the <input>.
 */
function FormInput({ label, value, onChange, hint, error, verified, ...rest }) {
  return (
    <label className="field">
      <span className="field-label field-label-row">
        {label}
        {verified !== undefined && (
          <span className={verified ? "badge-verified" : "badge-unverified"}>{verified ? "• Verified" : "• Not verified"}</span>
        )}
      </span>
      <input className={error ? "input input-error" : "input"} value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
      {error ? <span className="field-error">{error}</span> : hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

export default FormInput;
