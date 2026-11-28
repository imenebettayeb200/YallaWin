import { useState } from "react";
import { demoBuyerNames } from "../../Data";
import { eventBookings, formatShortDate, normalizeText } from "../../utils";
import Avatar from "../common/Avatar";
import Icon from "../common/Icon";
import Panel from "../common/Panel";
import SearchInput from "../common/SearchInput";

const pageSize = 8;

/*
 * AttendeesTable — the bookings of one event: name, ticket #, guests, date, payment / check-in,
 * with search, "Export list" (downloads a CSV file) and "See all".
 */
function AttendeesTable({ event, tickets, users }) {
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  const rows = eventBookings(event, tickets, users, demoBuyerNames).map((t) => ({ ticket: t, name: t.buyer }));
  const guests = rows.reduce((sum, r) => sum + r.ticket.qty, 0);

  const text = normalizeText(query);
  const filtered = rows.filter((r) => !text || normalizeText(r.name + " " + r.ticket.id).includes(text));
  const visible = showAll ? filtered : filtered.slice(0, pageSize);

  /* Builds a CSV text and downloads it (no library needed). */
  const exportList = () => {
    const lines = [["Name", "Ticket", "Guests", "Booked", "Payment", "Checked in"].join(",")];
    rows.forEach((r) => {
      lines.push(
        [r.name, r.ticket.id, r.ticket.qty, r.ticket.date, r.ticket.payment, r.ticket.checkedIn ? "yes" : "no"]
          .map((cell) => '"' + String(cell).replace(/"/g, '""') + '"')
          .join(","),
      );
    });
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = event.title.replace(/[^a-z0-9]+/gi, "-") + "-attendees.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <Panel
      title={"Attendees · " + guests + " tickets"}
      className="attendees"
      actions={
        <div className="attendees-tools">
          <SearchInput placeholder="Search attendees" value={query} onChange={setQuery}></SearchInput>
          <button type="button" className="btn btn-outline btn-sm" onClick={exportList} disabled={rows.length === 0}>
            <Icon name="upload" size={13}></Icon> Export list
          </button>
        </div>
      }
    >
      <div className="att-row att-head">
        <span>Name</span>
        <span>Ticket</span>
        <span>Guests</span>
        <span>Booked</span>
        <span>Payment</span>
        <span>Door</span>
      </div>
      {visible.length === 0 && <p className="muted small att-empty">No attendees yet.</p>}
      {visible.map((r) => (
        <div key={r.ticket.id} className="att-row">
          <span className="att-name">
            <Avatar name={r.name} size={26}></Avatar> {r.name}
          </span>
          <span className="mono small">#{r.ticket.id}</span>
          <span>{r.ticket.qty}</span>
          <span className="small">{formatShortDate(r.ticket.date)}</span>
          <span>
            <span className={r.ticket.payment === "door" ? "pay-pill pending" : "pay-pill"}>
              {r.ticket.payment === "door" ? "At door" : "Paid"}
            </span>
          </span>
          <span className="small">
            {r.ticket.checkedIn ? <span className="text-green">✔ {r.ticket.checkedInAt}</span> : <span className="muted">—</span>}
          </span>
        </div>
      ))}
      <div className="att-foot">
        <span className="muted small">
          Showing {visible.length} of {filtered.length} bookings
        </span>
        {filtered.length > pageSize && (
          <button type="button" className="link-blue link-button" onClick={() => setShowAll(!showAll)}>
            {showAll ? "Show less" : "See all attendees"} <Icon name="chevronRight" size={13}></Icon>
          </button>
        )}
      </div>
    </Panel>
  );
}

export default AttendeesTable;
