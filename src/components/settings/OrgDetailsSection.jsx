import { categories, orgTypes } from "../../Data";
import FormInput from "./FormInput";
import SettingsSection from "./SettingsSection";

/* OrgDetailsSection — public details: name, OrganizationID (read only), type, about, website, Instagram, event types. */
function OrgDetailsSection({ form, organizationId, errors, onChange }) {
  const toggleType = (category) => {
    const list = form.eventTypes.includes(category)
      ? form.eventTypes.filter((c) => c !== category)
      : [...form.eventTypes, category];
    onChange("eventTypes", list);
  };

  return (
    <SettingsSection id="details" title="Organization details" subtitle="Public information about your organization.">
      <FormInput label="Organization name" value={form.name} error={errors.name} maxLength={60} onChange={(v) => onChange("name", v)}></FormInput>
      <div className="two-cols">
        <FormInput
          label="OrganizationID"
          value={organizationId || "Given after approval"}
          readOnly
          hint="Used to sign in. Contact support to change it."
          onChange={() => {}}
        ></FormInput>
        <label className="field">
          <span className="field-label">Type</span>
          <select className="input" value={form.type} onChange={(e) => onChange("type", e.target.value)}>
            {orgTypes.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="field">
        <span className="field-label">About ({form.bio.length}/300)</span>
        <textarea className="input textarea" rows={3} maxLength={300} value={form.bio} onChange={(e) => onChange("bio", e.target.value)}></textarea>
      </label>
      <div className="two-cols">
        <FormInput label="Website" value={form.website} placeholder="follamour.tn" onChange={(v) => onChange("website", v)}></FormInput>
        <FormInput label="Instagram" value={form.instagram} placeholder="@follamour" onChange={(v) => onChange("instagram", v)}></FormInput>
      </div>
      <span className="field-label">Event types</span>
      <div className="chips">
        {categories.map((c) => (
          <button key={c} type="button" className={form.eventTypes.includes(c) ? "chip big active" : "chip big"} onClick={() => toggleType(c)}>
            {c}
          </button>
        ))}
      </div>
    </SettingsSection>
  );
}

export default OrgDetailsSection;
