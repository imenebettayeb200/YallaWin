import { useEffect, useState } from "react";
import { adminBookingTabs } from "../../Data";
import { formatNumber, formatTND, normalizeText } from "../../utils";
import AdminHeader from "../../components/admin/AdminHeader";
import AdminBookingRow from "../../components/admin/AdminBookingRow";
import KpiCard from "../../components/dashboard/KpiCard";
import PillTabs from "../../components/common/PillTabs";
import SearchInput from "../../components/common/SearchInput";
import Pagination from "../../components/common/Pagination";
import EmptyState from "../../components/common/EmptyState";

const pageSize = 12;

/* AdminBookings — /admin/bookings. Every ticket sold on YallaWin: search, filter, cancel & refund. */
function AdminBookings({ users, events, tickets, onCancel }) {
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    document.title = "Bookings · YallaWin Admin";
    window.scrollTo(0, 0);
  }, []);

  const counts = {};
  adminBookingTabs.forEach((t) => {
    counts[t.key] = tickets.filter((b) => t.key === "all" || b.status === t.key).length;
  });

  const text = normalizeText(query);
  const rows = tickets
    .map((t) => ({
      ticket: t,
      event: events.find((e) => e.id === t.eventId),
      buyer: users.find((u) => u.id === t.userId),
    }))
    .filter((row) => tab === "all" || row.ticket.status === tab)
    .filter((row) => {
      if (!text) return true;
      const haystack = normalizeText(
        [
          row.ticket.id,
          row.ticket.name,
          row.ticket.email,
          row.event ? row.event.title : "",
          row.buyer ? row.buyer.firstName + " " + row.buyer.lastName + " " + row.buyer.email : "",
        ].join(" "),
      );
      return haystack.includes(text);
    })
    .sort((a, b) => b.ticket.date.localeCompare(a.ticket.date));

  const confirmed = tickets.filter((t) => t.status === "confirmed");
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pageCount);
  const visible = rows.slice((current - 1) * pageSize, current * pageSize);

  return (
    <div className="page admin-page">
      <AdminHeader eyebrow="SALES" title="Bookings" subtitle="Every ticket bought on YallaWin. Refunds are free before the event."></AdminHeader>

      <div className="kpi-grid kpi-grid-3">
        <KpiCard label="Bookings" icon="ticketPlain" value={formatNumber(tickets.length)}></KpiCard>
        <KpiCard
          label="Paid by buyers"
          icon="wallet"
          value={formatTND(confirmed.reduce((sum, t) => sum + t.total, 0))}
        ></KpiCard>
        <KpiCard label="Cancelled" icon="x" value={counts.cancelled}></KpiCard>
      </div>

      <div className="toolbar">
        <PillTabs
          tabs={adminBookingTabs}
          value={tab}
          counts={counts}
          onChange={(key) => {
            setTab(key);
            setPage(1);
          }}
        ></PillTabs>
        <SearchInput
          placeholder="Ticket #, name, email, event"
          value={query}
          onChange={(value) => {
            setQuery(value);
            setPage(1);
          }}
        ></SearchInput>
      </div>

      <div className="panel adm-table">
        <div className="adm-row adm-booking adm-head" role="row">
          <span>Ticket</span>
          <span>Buyer</span>
          <span>Event</span>
          <span>Qty</span>
          <span>Total</span>
          <span>Payment</span>
          <span>Status</span>
          <span></span>
        </div>
        {visible.length === 0 && <EmptyState icon="ticketPlain" title="No bookings found" text="Try another search."></EmptyState>}
        {visible.map((row) => (
          <AdminBookingRow
            key={row.ticket.id}
            ticket={row.ticket}
            event={row.event}
            buyer={row.buyer}
            onCancel={onCancel}
          ></AdminBookingRow>
        ))}
        {rows.length > pageSize && (
          <Pagination page={current} pageCount={pageCount} onChange={setPage} shown={visible.length} total={rows.length}></Pagination>
        )}
      </div>
    </div>
  );
}

export default AdminBookings;
