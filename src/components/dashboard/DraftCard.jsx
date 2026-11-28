import { Link } from "react-router-dom";
import { cityOf, coverStyle, formatShortDate, formatTime } from "../../utils";
import Icon from "../common/Icon";

/*
 * DraftCard — one draft in Events › Drafts: cover (or "Add a cover image"), title, date, venue,
 * "Ready to publish" bar, the checklist, "Continue drafting" and delete.
 */
function DraftCard({ event, verified, onDelete }) {
  const checks = [
    { label: "Cover image", done: Boolean(event.image) },
    { label: "Title & category", done: event.title.trim().length >= 3 },
    { label: "Date, time & venue", done: Boolean(event.date && event.startTime && event.venue.trim()) },
    { label: "At least one ticket tier", done: event.tiers.length > 0 },
    { label: "Organization verified", done: verified },
  ];
  const percent = Math.round((checks.filter((c) => c.done).length / checks.length) * 100);
  const editLink = "/org/events/" + event.id + "/edit";

  const remove = () => {
    if (window.confirm('Delete the draft "' + (event.title || "Untitled") + '"?')) onDelete(event.id);
  };

  return (
    <article className="panel draft-card">
      <Link to={editLink} className={event.image ? "draft-cover" : "draft-cover empty"} style={event.image ? coverStyle(event) : {}}>
        {!event.image && (
          <>
            <Icon name="image" size={20}></Icon>
            <span>Add a cover image</span>
          </>
        )}
      </Link>

      <div className="draft-info">
        <p className="draft-tags">
          <span className="tag">Draft</span>
          <span className="muted small">{event.category}</span>
        </p>
        <h3 className="draft-title">{event.title || "Untitled event"}</h3>
        <p className="muted small">
          <Icon name="calendar" size={12}></Icon> {event.date ? formatShortDate(event.date) + " · " + formatTime(event.startTime) : "No date yet"}
          {"  "}
          <Icon name="pin" size={12}></Icon> {event.venue ? cityOf(event.venue) : "No venue yet"}
        </p>
        <div className="draft-progress">
          <span className="small">Ready to publish</span>
          <span className="small strong">{percent}%</span>
        </div>
        <div className="pm-bar">
          <div className="pm-bar-fill" style={{ width: percent + "%" }}></div>
        </div>
      </div>

      <div className="draft-side">
        <p className="adm-label">Before you publish</p>
        <ul className="draft-checks">
          {checks.map((c) => (
            <li key={c.label} className={c.done ? "done" : ""}>
              <Icon name={c.done ? "check" : "x"} size={12}></Icon> {c.label}
            </li>
          ))}
        </ul>
        <div className="draft-actions">
          <Link to={editLink} className="btn btn-white btn-sm">
            <Icon name="pencil" size={13}></Icon> Continue drafting
          </Link>
          <button type="button" className="round-btn" onClick={remove} aria-label="Delete draft">
            <Icon name="trash" size={13}></Icon>
          </button>
        </div>
      </div>
    </article>
  );
}

export default DraftCard;
