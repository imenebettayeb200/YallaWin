import { useState } from "react";
import { maskAccount } from "../../utils";

/* MaskedField — bank account shown as "•••• •••• •••• 4417" with a "Change" button to type a new one. */
function MaskedField({ label, value, onChange }) {
  const [editing, setEditing] = useState(false);
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {editing ? (
        <input
          className="input"
          autoFocus
          placeholder="20 digits (RIB)"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^\d ]/g, ""))}
          onBlur={() => setEditing(false)}
        />
      ) : (
        <span className="input masked">
          <span>{maskAccount(value)}</span>
          <button type="button" className="link-blue link-button" onClick={() => setEditing(true)}>
            Change
          </button>
        </span>
      )}
    </label>
  );
}

export default MaskedField;
