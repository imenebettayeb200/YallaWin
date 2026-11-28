import { Link } from "react-router-dom";
import { eventCapacity, eventRevenue, eventSold, eventStatus, formatShortDate, formatTime, formatTND } from "../../utils";
import EventThumb from "../common/EventThumb";
import Icon from "../common/Icon";
import ProgressBar from "../common/ProgressBar";
import StatusBadge from "../common/StatusBadge";

/*
 * AdminEventRow — one event in Admin › Events: photo, title, host, date, sold, revenue, status,
 * and the actions: pin to Top picks (★), hide / publish, open, delete.
 */
function AdminEventRow({ event, hostName, onToggleFeatured, onSetVisibility, onDelete }) {
  const status = eventStatus(event);
  const sold = eventSold(event);
  const published = event.status === "published";

  const remove = () => {
    const warning = sold > 0 ? "\n" + sold + " tickets were sold: refund the buyers first." : "";
    if (window.confirm('Delete "' + event.title + '"? This cannot be undone.' + warning)) onDelete(event.id);
  };

  return (
    <div className="adm-row adm-event" role="row">
      <span className="adm-person">
        <EventThumb event={event} size={42}></EventThumb>
        <span>
          <span className="strong">
            {event.title} {event.featured && <span className="featured-pill">★ Featured</span>}
          </span>
          <span className="muted small">
            {event.category} · {hostName}
          </span>
        </span>
      </span>
      <span className="small">
        {event.date ? formatShortDate(event.date) + " · " + formatTime(event.startTime) : "No date"}
      </span>
      <span className="adm-sold">
        <span className="small">
          {sold} / {eventCapacity(event)}
        </span>
        <ProgressBar value={sold} max={eventCapacity(event)} color="var(--green)"></ProgressBar>
      </span>
      <span className="small">{formatTND(eventRevenue(event))}</span>
      <span>
        <StatusBadge status={status}></StatusBadge>
      </span>
      <span className="adm-actions">
        <button
          type="button"
          className={event.featured ? "chip-btn on" : "chip-btn"}
          onClick={() => onToggleFeatured(event.id)}
          disabled={!published}
          title={event.featured ? "Remove from Top picks" : "Pin to Top picks"}
          aria-label={event.featured ? "Remove from Top picks" : "Pin to Top picks"}
        >
          <Icon name="sparkle" size={13}></Icon>
        </button>
        <button
          type="button"
          className="chip-btn"
          onClick={() => onSetVisibility(event.id, published ? "draft" : "published")}
          title={published ? "Hide from the website" : "Publish again"}
          aria-label={published ? "Hide from the website" : "Publish again"}
        >
          <Icon name={published ? "eyeOff" : "eye"} size={13}></Icon>
        </button>
        <Link to={"/event/" + event.id} className="chip-btn" title="Open the event page" aria-label="Open the event page">
          <Icon name="external" size={13}></Icon>
        </Link>
        <button type="button" className="chip-btn danger" onClick={remove} aria-label={"Delete " + event.title}>
          <Icon name="trash" size={13}></Icon>
        </button>
      </span>
    </div>
  );
}

export default AdminEventRow;
