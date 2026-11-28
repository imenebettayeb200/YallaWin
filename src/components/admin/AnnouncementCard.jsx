import { useState } from "react";
import Icon from "../common/Icon";

/*
 * AnnouncementCard — message shown at the top of the home page for every visitor.
 * The admin writes it, switches it on/off and sees a live preview. onSave({ announcementOn, announcement }).
 */
function AnnouncementCard({ settings, onSave }) {
  const [on, setOn] = useState(settings.announcementOn);
  const [text, setText] = useState(settings.announcement);
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (on && text.trim().length < 5) {
      setError("Write at least 5 characters, or switch the banner off.");
      return;
    }
    setError("");
    onSave({ announcementOn: on, announcement: text.trim() }, on ? "Updated the home page announcement" : "Turned off the announcement");
  };

  return (
    <form className="panel form-panel" onSubmit={submit}>
      <div className="panel-head">
        <h2 className="panel-title">Home page announcement</h2>
        <button
          type="button"
          className={on ? "filter-pill toggle-pill active" : "filter-pill toggle-pill"}
          onClick={() => setOn(!on)}
          aria-pressed={on}
        >
          {on ? "On" : "Off"} <span className="switch"></span>
        </button>
      </div>
      <label className="field">
        <span className="field-label">Message ({text.length}/140)</span>
        <textarea
          className={error ? "input textarea input-error" : "input textarea"}
          rows={2}
          maxLength={140}
          value={text}
          onChange={(e) => setText(e.target.value)}
        ></textarea>
        {error && <span className="field-error">{error}</span>}
      </label>
      <p className="adm-label">Preview</p>
      <div className={on ? "announcement preview" : "announcement preview off"}>
        <Icon name="sparkle" size={14}></Icon>
        <p>{text || "Your message"}</p>
      </div>
      <button type="submit" className="btn btn-gradient">
        Publish announcement
      </button>
    </form>
  );
}

export default AnnouncementCard;
