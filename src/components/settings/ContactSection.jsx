import FormInput from "./FormInput";
import SettingsSection from "./SettingsSection";

/* ContactSection — email and phone with their Verified badges, and "Verify" for an unverified phone. */
function ContactSection({ form, errors, phoneVerified, onChange, onVerifyPhone }) {
  return (
    <SettingsSection id="contact" title="Contact details" subtitle="Your tickets and reminders are sent here.">
      <div className="two-cols">
        <FormInput
          label="Email"
          type="email"
          value={form.email}
          error={errors.email}
          verified={true}
          hint="Changing it sends a confirmation link to the new address."
          onChange={(v) => onChange("email", v)}
        ></FormInput>
        <FormInput
          label="Phone"
          type="tel"
          value={form.phone}
          placeholder="+216 22 345 678"
          verified={phoneVerified}
          hint="We'll text a code to confirm a new number."
          onChange={(v) => onChange("phone", v)}
        ></FormInput>
      </div>
      {!phoneVerified && (
        <button type="button" className="btn btn-outline btn-sm" onClick={onVerifyPhone}>
          Verify my phone number
        </button>
      )}
    </SettingsSection>
  );
}

export default ContactSection;
