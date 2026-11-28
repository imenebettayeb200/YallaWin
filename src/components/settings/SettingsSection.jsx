/* SettingsSection — one card of a settings page: title, small subtitle and the fields (children). */
function SettingsSection({ id, title, subtitle, danger, children }) {
  return (
    <section id={id} className={danger ? "panel settings-section danger" : "panel settings-section"}>
      <h2 className="settings-title">{title}</h2>
      {subtitle && <p className="settings-sub">{subtitle}</p>}
      {children}
    </section>
  );
}

export default SettingsSection;
