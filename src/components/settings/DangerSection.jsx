import SettingsSection from "./SettingsSection";

/* DangerSection — red card at the bottom of a settings page (Deactivate organization / Delete account). */
function DangerSection({ id, title, text, buttonLabel, onClick }) {
  return (
    <SettingsSection id={id} title={title} subtitle={text} danger>
      <button type="button" className="btn btn-outline btn-danger btn-sm" onClick={onClick}>
        {buttonLabel}
      </button>
    </SettingsSection>
  );
}

export default DangerSection;
