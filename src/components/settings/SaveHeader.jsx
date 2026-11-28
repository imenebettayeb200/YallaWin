/*
 * SaveHeader — title of a settings page with "All changes saved" / "Unsaved changes",
 * and the Discard changes / Save changes buttons (only active when something changed).
 */
function SaveHeader({ title, dirty, onDiscard, onSave, children }) {
  return (
    <header className="page-header save-header">
      <div>
        <h1 className="page-title">{title}</h1>
        <p className={dirty ? "page-subtitle unsaved" : "page-subtitle"}>{dirty ? "● Unsaved changes" : "All changes saved"}</p>
      </div>
      <div className="page-actions">
        {children}
        <button type="button" className="btn btn-outline" onClick={onDiscard} disabled={!dirty}>
          Discard changes
        </button>
        <button type="button" className={dirty ? "btn btn-white" : "btn btn-muted"} onClick={onSave} disabled={!dirty}>
          Save changes
        </button>
      </div>
    </header>
  );
}

export default SaveHeader;
