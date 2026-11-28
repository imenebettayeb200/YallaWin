import { useState } from "react";
import PasswordField from "../auth/PasswordField";
import Toggle from "../common/Toggle";
import SettingsSection from "./SettingsSection";

/*
 * SecuritySection — change the password (current, new, confirm) and switch two-step verification.
 * onChangePassword(current, next) returns an error text or "". onToggleTwoStep(on).
 */
function SecuritySection({ subtitle, twoStep, twoStepText, onChangePassword, onToggleTwoStep }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const update = () => {
    setDone("");
    if (!current) return setError("Enter your current password.");
    if (next !== confirm) return setError("The two new passwords are different.");
    const problem = onChangePassword(current, next);
    if (problem) return setError(problem);
    setError("");
    setCurrent("");
    setNext("");
    setConfirm("");
    setDone("Password updated.");
    return undefined;
  };

  return (
    <SettingsSection id="security" title="Security" subtitle={subtitle}>
      <PasswordField label="Current password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
      <div className="two-cols">
        <PasswordField
          label="New password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
        />
        <PasswordField
          label="Confirm new password"
          placeholder="Type it again"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
      </div>
      {error && <p className="field-error">{error}</p>}
      {done && <p className="field-info">{done}</p>}
      <button type="button" className="btn btn-outline btn-sm" onClick={update} disabled={!current && !next}>
        Update password
      </button>
      <div className="switch-row settings-switch">
        <div>
          <p className="strong small">Two-step verification</p>
          <p className="muted small">{twoStepText}</p>
        </div>
        <Toggle checked={twoStep} onChange={onToggleTwoStep} label="Two-step verification"></Toggle>
      </div>
    </SettingsSection>
  );
}

export default SecuritySection;
