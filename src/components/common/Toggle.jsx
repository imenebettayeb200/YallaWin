/* Toggle — on/off switch (two-step verification, ticket sales...). */
function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      className={checked ? "toggle on" : "toggle"}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
    >
      <span></span>
    </button>
  );
}

export default Toggle;
