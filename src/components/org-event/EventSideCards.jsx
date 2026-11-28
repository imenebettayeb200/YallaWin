import { formatTND, minPrice } from "../../utils";
import Icon from "../common/Icon";
import Panel from "../common/Panel";

/*
 * EventSideCards — right column of the organizer event page:
 *  Event day (check-ins + Scan tickets), Ticket sales (on/off switch, price, capacity)
 *  and Quick actions (Message attendees, Duplicate event, Cancel event).
 */
function EventSideCards({ event, checkedIn, capacity, salesOpen, onScan, onToggleSales, onMessage, onDuplicate, onCancel }) {
  const price = minPrice(event);
  return (
    <div className="ev-side">
      <Panel title="Event day">
        <p className="muted small">Scan each guest's QR ticket at the entrance to check them in.</p>
        <div className="checkin-meter">
          <span>Checked in</span>
          <strong>
            {checkedIn} / {capacity}
          </strong>
        </div>
        <div className="pm-bar">
          <div className="pm-bar-fill" style={{ width: Math.min(100, (checkedIn / Math.max(1, capacity)) * 100) + "%" }}></div>
        </div>
        <button type="button" className="btn btn-white side-btn" onClick={onScan}>
          <Icon name="qr" size={15}></Icon> Scan tickets
        </button>
      </Panel>

      <Panel title="Ticket sales">
        <div className="switch-row">
          <div>
            <p className="strong small">{salesOpen ? "Ticket sales are open" : "Ticket sales are paused"}</p>
            <p className="muted small">{salesOpen ? "People can book the remaining spots." : "The Book button is hidden for now."}</p>
          </div>
          <button
            type="button"
            className={salesOpen ? "toggle on" : "toggle"}
            onClick={onToggleSales}
            role="switch"
            aria-checked={salesOpen}
            aria-label="Ticket sales"
          >
            <span></span>
          </button>
        </div>
        <div className="side-facts">
          <span>Price per ticket</span>
          <strong>{price === 0 ? "Free" : "from " + formatTND(price)}</strong>
          <span>Capacity</span>
          <strong>{capacity} spots</strong>
        </div>
      </Panel>

      <Panel title="Quick actions">
        <button type="button" className="quick-action" onClick={onMessage}>
          <Icon name="message" size={15}></Icon>
          <span>
            <strong>Message attendees</strong>
            <span className="muted small">Send an update to every ticket holder</span>
          </span>
        </button>
        <button type="button" className="quick-action" onClick={onDuplicate}>
          <Icon name="copy" size={15}></Icon>
          <span>
            <strong>Duplicate event</strong>
            <span className="muted small">Reuse these details for a new date</span>
          </span>
        </button>
        <button type="button" className="quick-action danger" onClick={onCancel}>
          <Icon name="x" size={15}></Icon>
          <span>
            <strong>Cancel event</strong>
            <span className="muted small">Attendees are notified and refunded</span>
          </span>
        </button>
      </Panel>
    </div>
  );
}

export default EventSideCards;
