import { Link } from "react-router-dom";
import { coverStyle, formatShortDate, formatTime } from "../../utils";
import Icon from "../common/Icon";
import StatusBadge from "../common/StatusBadge";

/*
 * EventHero — top of the organizer event page: photo, status + category, the title in italic serif,
 * date and venue, description and the buttons (children: Edit event / Share or Export report).
 */
function EventHero({ event, status, backTo, backLabel, children }) {
  return (
    <>
      <Link to={backTo} className="back-link">
        <Icon name="arrowLeft" size={14}></Icon> {backLabel}
      </Link>
      <section className="panel ev-hero">
        <div className="ev-hero-cover" style={coverStyle(event)}></div>
        <div className="ev-hero-info">
          <p className="ev-hero-tags">
            <StatusBadge status={status}></StatusBadge>
            <span className="tag">{event.category}</span>
          </p>
          <h1 className="ev-hero-title">{event.title}</h1>
          <p className="ev-hero-meta">
            <span>
              <Icon name="calendar" size={14}></Icon> {event.date ? formatShortDate(event.date, true) : "No date"} ·{" "}
              {formatTime(event.startTime)} – {formatTime(event.endTime)}
            </span>
            <span>
              <Icon name="pin" size={14}></Icon> {event.venue}
            </span>
          </p>
          {event.description && <p className="ev-hero-desc">{event.description}</p>}
          <div className="ev-hero-actions">{children}</div>
        </div>
      </section>
    </>
  );
}

export default EventHero;
