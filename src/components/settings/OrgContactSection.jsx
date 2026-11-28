import FormInput from "./FormInput";
import SettingsSection from "./SettingsSection";

/* OrgContactSection — contact email and phone (with Verified), address, city & postcode, default venue capacity. */
function OrgContactSection({ form, errors, emailVerified, phoneVerified, onChange }) {
  return (
    <SettingsSection id="contact" title="Contact and location" subtitle="Where guests and YallaWin can reach you.">
      <div className="two-cols">
        <FormInput
          label="Contact email"
          type="email"
          value={form.contactEmail}
          error={errors.contactEmail}
          verified={emailVerified}
          onChange={(v) => onChange("contactEmail", v)}
        ></FormInput>
        <FormInput label="Phone" type="tel" value={form.phone} verified={phoneVerified} onChange={(v) => onChange("phone", v)}></FormInput>
        <FormInput label="Street address" value={form.address} onChange={(v) => onChange("address", v)}></FormInput>
        <FormInput label="City and postcode" value={form.postcode} onChange={(v) => onChange("postcode", v)}></FormInput>
        <FormInput
          label="Default venue capacity"
          type="number"
          min="1"
          value={form.defaultCapacity}
          error={errors.defaultCapacity}
          hint="Pre-filled when you create an event."
          onChange={(v) => onChange("defaultCapacity", v)}
        ></FormInput>
      </div>
    </SettingsSection>
  );
}

export default OrgContactSection;
