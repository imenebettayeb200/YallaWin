import FormInput from "./FormInput";
import SettingsSection from "./SettingsSection";

/* PersonalSection — first / last name, username, date of birth, city and a short bio. */
function PersonalSection({ form, errors, onChange }) {
  return (
    <SettingsSection id="personal" title="Personal information" subtitle="This is how other people see you on YallaWin.">
      <div className="two-cols">
        <FormInput label="First name" value={form.firstName} error={errors.firstName} onChange={(v) => onChange("firstName", v)}></FormInput>
        <FormInput label="Last name" value={form.lastName} error={errors.lastName} onChange={(v) => onChange("lastName", v)}></FormInput>
        <FormInput
          label="Username"
          value={form.username}
          error={errors.username}
          hint="yallawin.tn/@ + your username"
          onChange={(v) => onChange("username", v.toLowerCase().replace(/[^a-z0-9_.]/g, ""))}
        ></FormInput>
        <FormInput label="Date of birth" type="date" value={form.birthDate} onChange={(v) => onChange("birthDate", v)}></FormInput>
        <FormInput label="City" value={form.city} onChange={(v) => onChange("city", v)}></FormInput>
      </div>
      <label className="field">
        <span className="field-label">Bio</span>
        <textarea className="input textarea" rows={3} maxLength={160} value={form.bio} onChange={(e) => onChange("bio", e.target.value)}></textarea>
        <span className="field-hint">Up to 160 characters ({160 - form.bio.length} left).</span>
      </label>
    </SettingsSection>
  );
}

export default PersonalSection;
