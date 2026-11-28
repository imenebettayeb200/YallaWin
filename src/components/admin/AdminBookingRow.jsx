import { formatShortDate, formatTND, isPast } from "../../utils";
import Icon from "../common/Icon";
import RoleBadge from "../common/RoleBadge";

/*
 * AdminBookingRow — one booking in Admin › Bookings: ticket number, buyer, event,
 * quantity, total, payment, status and "Cancel & refund" (only before the event).
 * Bookings without a buyer are batch sales from the demo history ("Guest checkout").
 */
function AdminBookingRow({ ticket, event, buyer, onCancel }) {
  const canCancel = ticket.status === "confirmed" && event && !isPast(event);
  const name = buyer ? buyer.firstName + " " + buyer.lastName : ticket.name || "Guest checkout";
  const email = buyer ? buyer.email : ticket.email || "batch sale";

  const cancel = () => {
    if (window.confirm("Cancel booking #" + ticket.id + " and refund " + formatTND(ticket.total) + " to " + name + "?")) {
      onCancel(ticket.id);
    }
  };

  return (
    <div className="adm-row adm-booking" role="row">
      <span className="mono strong">#{ticket.id}</span>
      <span>
        <span className="strong small">{name}</span>
        <span className="muted small">{email}</span>
      </span>
      <span className="small">
        {event ? event.title : "Deleted event"}
        <span className="muted small">booked {formatShortDate(ticket.date, true)}</span>
      </span>
      <span className="small">
        {ticket.qty} × {ticket.price === 0 ? "Free" : ticket.price + " TND"}
      </span>
      <span className="strong small">{ticket.total === 0 ? "Free" : formatTND(ticket.total)}</span>
      <span className="muted small">{ticket.payment}</span>
      <span>
        <RoleBadge value={ticket.status}></RoleBadge>
      </span>
      <span className="adm-actions">
        {canCancel && (
          <button type="button" className="chip-btn warn" onClick={cancel}>
            <Icon name="x" size={12}></Icon> Refund
          </button>
        )}
      </span>
    </div>
  );
}

export default AdminBookingRow;
