import Avatar from "../common/Avatar";
import ImageButton from "./ImageButton";
import SettingsSection from "./SettingsSection";

/* OrgBrandingSection — "Logo and cover": wide cover photo + square logo, shown on event pages and in search. */
function OrgBrandingSection({ name, logo, cover, onChange, onError }) {
  return (
    <SettingsSection id="branding" title="Logo and cover" subtitle="Shown on your event pages and in search.">
      <div className="org-cover" style={cover ? { backgroundImage: 'url("' + cover + '")' } : {}}>
        {!cover && <span className="muted small">No cover yet</span>}
        <ImageButton label="Change cover" className="org-cover-btn" onPick={(img) => onChange("cover", img)} onError={onError}></ImageButton>
      </div>
      <div className="org-logo-row">
        <Avatar name={name} size={64} square photo={logo}></Avatar>
        <ImageButton label="Change logo" onPick={(img) => onChange("logo", img)} onError={onError}></ImageButton>
        {logo && (
          <button type="button" className="btn btn-outline btn-danger btn-sm" onClick={() => onChange("logo", "")}>
            Remove
          </button>
        )}
        <span className="muted small">Square PNG, at least 400 × 400 px.</span>
      </div>
    </SettingsSection>
  );
}

export default OrgBrandingSection;
