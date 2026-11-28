import { Link } from "react-router-dom";
import { averageRating, eventCapacity, eventRevenue, eventSold, formatShortDate, formatTime, formatTND } from "../../utils";
import EventThumb from "../common/EventThumb";
import Icon from "../common/Icon";
import Stars from "../common/Stars";
import StatusBadge from "../common/StatusBadge";

/* PastEventCard — one finished event in Events › Past: photo, title, attendance, revenue, rating and "Report". */
function PastEventCard({ event, status, reviews }) {
  const sold = eventSold(event);
  const avg = averageRating(reviews);
  const report = "/org/events/" + event.id + "/report";
  return (
    <Link to={report} className="panel past-card">
      <EventThumb event={event} size={84}></EventThumb>
      <div className="past-info">
        <StatusBadge status={status}></StatusBadge>
        <h3 className="draft-title">{event.title}</h3>
        <p className="muted small">
          {formatShortDate(event.date, true)} · {formatTime(event.startTime)} · {event.venue}
        </p>
      </div>
      <div className="past-numbers">
        <span>
          <strong>
            {sold} / {eventCapacity(event)}
          </strong>{" "}
          attended
        </span>
        <span>
          <strong>{formatTND(eventRevenue(event))}</strong>
        </span>
        <span className="past-rating">
          {reviews.length ? (
            <>
              <Stars rating={avg} size={11}></Stars> {avg.toFixed(1)} · {reviews.length} reviews
            </>
          ) : (
            <span className="muted small">No reviews</span>
          )}
        </span>
      </div>
      <span className="btn btn-outline btn-sm">
        <Icon name="overview" size={13}></Icon> Report
      </span>
    </Link>
  );
}

export default PastEventCard;
