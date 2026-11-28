import { useEffect } from "react";
import { createPortal } from "react-dom";
import { formatShortDate, formatTime, ticketQrValue } from "../../utils";
import Icon from "../common/Icon";
import QrCode from "../common/QrCode";

/*
 * QrModal — full-screen ticket QR code to show at the entrance.
 * Escape, the ✕ button or a click outside closes it. The page behind does not scroll.
 * createPortal draws it directly in <body>, so cards with blur/transform around the ticket
 * cannot squeeze it.
 */
function QrModal({ ticket, event, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return createPortal(
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="qr-modal" role="dialog" aria-modal="true" aria-label={"Ticket " + ticket.id}>
        <button type="button" className="icon-btn qr-modal-close" onClick={onClose} aria-label="Close">
          <Icon name="x" size={16}></Icon>
        </button>
        <p className="yw-ticket-label">SCAN AT THE ENTRANCE</p>
        <h2 className="qr-modal-title">{event.title}</h2>
        <p className="muted small">
          {formatShortDate(event.date)} · {formatTime(event.startTime)} · {event.venue}
        </p>
        <div className="qr-modal-code">
          <QrCode value={ticketQrValue(ticket)} size={260}></QrCode>
        </div>
        <p className="qr-modal-number">
          #{ticket.id} · {ticket.qty} {ticket.qty > 1 ? "guests" : "guest"}
        </p>
        <p className="muted small center">Turn your screen brightness up for a faster scan.</p>
      </div>
    </div>,
    document.body,
  );
}

export default QrModal;
