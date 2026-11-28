/* Segmented — big choice buttons side by side (After each event | Weekly | Monthly). options: [{ key, label }] */
function Segmented({ options, value, onChange }) {
  return (
    <div className="seg-big" role="radiogroup">
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          role="radio"
          aria-checked={value === o.key}
          className={value === o.key ? "active" : ""}
          onClick={() => onChange(o.key)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default Segmented;
