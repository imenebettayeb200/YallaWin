import { payoutSchedules } from "../../Data";
import Icon from "../common/Icon";
import Segmented from "../common/Segmented";
import FormInput from "./FormInput";
import MaskedField from "./MaskedField";
import SettingsSection from "./SettingsSection";

/*
 * PayoutSection — "Payouts": where ticket money is sent (holder, bank, RIB) and how often.
 * value = { holder, bank, rib, schedule }; onChange(key, newValue).
 * verifiedBox = optional green box ("Identity verified"); note = small text under the schedule.
 */
function PayoutSection({ subtitle, value, onChange, showHolder, verifiedBox, note }) {
  return (
    <SettingsSection id="payouts" title="Payouts" subtitle={subtitle}>
      {verifiedBox}
      <div className="two-cols">
        {showHolder && (
          <FormInput label="Account holder name" value={value.holder} onChange={(v) => onChange("holder", v)}></FormInput>
        )}
        <FormInput label="Bank" value={value.bank} placeholder="Banque de Tunisie" onChange={(v) => onChange("bank", v)}></FormInput>
        {!showHolder && <MaskedField label="Account (RIB)" value={value.rib} onChange={(v) => onChange("rib", v)}></MaskedField>}
      </div>
      {showHolder && <MaskedField label="Account (RIB)" value={value.rib} onChange={(v) => onChange("rib", v)}></MaskedField>}
      <span className="field-label">Payout schedule</span>
      <Segmented options={payoutSchedules} value={value.schedule} onChange={(v) => onChange("schedule", v)}></Segmented>
      {note && (
        <p className="field-hint settings-note">
          <Icon name="wallet" size={12}></Icon> {note}
        </p>
      )}
    </SettingsSection>
  );
}

export default PayoutSection;
