import { Link } from "react-router-dom";
import { coverStyle, directionsUrl, eventStart, formatCountdown, formatShortDate, formatTime } from "../../utils";
import Icon from "../common/Icon";
import TicketCard from "../booking/TicketCard";

/*
 * NextUpCard — the big card of "Going To" for the next event (Figma "Going To — user"):
 * photo on the left; on the right "Next up · in 4 days", the title in italic serif,
 * date and venue, the QR ticket, and View ticket / Directions / Cancel booking.
 * Cancelling is free until 24h before the event.
 */
function NextUpCard({ ticket, event, onCancel }) {
  const hoursLeft = (eventStart(event).getTime() - Date.now()) / 3600000;
  const canCancel = hoursLeft > 24;

  return (
    <section className="next-up panel">
      <Link to={"/event/" + event.id} className="next-up-cover" style={coverStyle(event)} aria-label={event.title}>
        <span className="tag tag-dark">• {event.category}</span>
      </Link>

      <div className="next-up-info">
        <p className="next-up-label">
          <span className="live-dot" aria-hidden="true"></span> Next up · {formatCountdown(eventStart(event))}
        </p>
        <h2 className="next-up-title">{event.title}</h2>
        <p className="next-up-meta">
          <Icon name="calendar" size={14}></Icon> {formatShortDate(event.date)} · {formatTime(event.startTime)}
          {event.endTime ? " – " + formatTime(event.endTime) : ""}
        </p>
        <p className="next-up-meta">
          <Icon name="pin" size={14}></Icon> {event.venue}
        </p>

        <TicketCard ticket={ticket} event={event} compact></TicketCard>

        <div className="next-up-actions">
          <Link to={"/ticket/" + ticket.id} className="btn btn-white btn-sm">
            <Icon name="qr" size={14}></Icon> View ticket
          </Link>
          <a href={directionsUrl(event)} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
            <Icon name="pin" size={14}></Icon> Directions
          </a>
          <button
            type="button"
            className="btn-link-danger"
            onClick={() => onCancel(ticket)}
            disabled={!canCancel}
            title={canCancel ? "Free cancellation until 24h before" : "Free cancellation ends 24h before the event"}
          >
            Cancel booking
          </button>
        </div>
      </div>
    </section>
  );
}

export default NextUpCard;
