import { useState } from "react";
import { formatShortDate, formatTime, ticketQrValue } from "../../utils";
import Icon from "../common/Icon";
import QrCode from "../common/QrCode";
import QrModal from "./QrModal";

/*
 * TicketCard — the ticket from the Figma design: white QR tile on the left,
 * "YOUR TICKET · #YW-4807 · 2 guests", the event name in italic serif, date and venue.
 * Click the QR tile to open it full screen (easier to scan at the door).
 *  compact  smaller version used inside the "Next up" card of Going To
 *           (the card already shows the title, date and venue, so the ticket only shows the code)
 */
function TicketCard({ ticket, event, compact }) {
  const [zoom, setZoom] = useState(false);
  const cancelled = ticket.status === "cancelled";
  const tier = event.tiers.find((t) => t.id === ticket.tierId);
  const guests = ticket.qty + " " + (ticket.qty > 1 ? "guests" : "guest");

  let className = "yw-ticket";
  if (compact) className += " compact";
  if (cancelled) className += " cancelled";

  return (
    <>
      <article className={className}>
        <button
          type="button"
          className="yw-ticket-qr"
          onClick={() => setZoom(true)}
          disabled={cancelled}
          aria-label="Show the QR code full screen"
          title={cancelled ? "This ticket was cancelled" : "Tap to enlarge"}
        >
          <QrCode value={ticketQrValue(ticket)} size={compact ? 84 : 104}></QrCode>
          {cancelled ? (
            <span className="yw-ticket-void">CANCELLED</span>
          ) : (
            <span className="yw-ticket-zoom" aria-hidden="true">
              <Icon name="search" size={11}></Icon>
            </span>
          )}
        </button>

        <div className="yw-ticket-info">
          <p className="yw-ticket-label">
            YOUR TICKET{tier ? <span className="yw-ticket-tier">{tier.name}</span> : null}
          </p>
          <p className="yw-ticket-number">
            #{ticket.id} · {guests}
          </p>
          {compact ? (
            <p className="yw-ticket-line">Show this QR code at the entrance · tap to enlarge</p>
          ) : (
            <>
              <h3 className="yw-ticket-title">{event.title}</h3>
              <p className="yw-ticket-line">
                <Icon name="calendar" size={13}></Icon> {formatShortDate(event.date)} · {formatTime(event.startTime)}
              </p>
              <p className="yw-ticket-line">
                <Icon name="pin" size={13}></Icon> {event.venue}
              </p>
            </>
          )}
        </div>
      </article>

      {zoom && <QrModal ticket={ticket} event={event} onClose={() => setZoom(false)}></QrModal>}
    </>
  );
}

export default TicketCard;
