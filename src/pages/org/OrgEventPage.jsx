import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import {
  addDaysIso,
  arrivalsByHour,
  averageRating,
  eventAnalytics,
  eventCapacity,
  eventDailySales,
  eventStart,
  eventStatus,
  formatCountdown,
  formatNumber,
  formatShortDate,
  formatTND,
  percentOf,
  todayIso,
} from "../../utils";
import Panel from "../../components/common/Panel";
import EmptyState from "../../components/common/EmptyState";
import Icon from "../../components/common/Icon";
import KpiCard from "../../components/dashboard/KpiCard";
import Delta from "../../components/common/Delta";
import ProgressBar from "../../components/common/ProgressBar";
import EventHero from "../../components/org-event/EventHero";
import StatTile from "../../components/org-event/StatTile";
import SalesPerDay from "../../components/org-event/SalesPerDay";
import PaymentMethods from "../../components/org-event/PaymentMethods";
import AttendeesTable from "../../components/org-event/AttendeesTable";
import EventSideCards from "../../components/org-event/EventSideCards";
import ScanModal from "../../components/org-event/ScanModal";
import MessageModal from "../../components/org-event/MessageModal";
import ArrivalsChart from "../../components/org-event/ArrivalsChart";
import PayoutSummary from "../../components/org-event/PayoutSummary";
import ReportReviews from "../../components/org-event/ReportReviews";

/*
 * OrgEventPage — /org/events/:id (and /org/events/:id/report).
 *  - draft      → goes to the editor ("Finish your draft")
 *  - upcoming   → live dashboard: numbers, performance, sales per day, payment methods,
 *                 attendees, Event day (scan tickets), ticket sales switch, quick actions
 *  - ended      → report: numbers, performance, sales, "On the night", payout, reviews
 * State: which popup is open ("scan" / "message" / null).
 */
function OrgEventPage({
  organization,
  users,
  events,
  tickets,
  reviews,
  payouts,
  settings,
  onUpdateEvent,
  onDuplicate,
  onCancelEvent,
  onCheckIn,
  onMessage,
  showToast,
}) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [popup, setPopup] = useState(null);
  const event = events.find((e) => e.id === id && e.orgId === organization.id);

  useEffect(() => {
    document.title = (event ? event.title : "Event") + " · YallaWin";
    window.scrollTo(0, 0);
  }, [id]);

  if (!event) {
    return (
      <div className="page">
        <Panel>
          <EmptyState
            title="This event doesn't exist"
            text="It may have been deleted."
            action={
              <Link to="/org/events" className="btn btn-outline">
                Back to events
              </Link>
            }
          ></EmptyState>
        </Panel>
      </div>
    );
  }

  const status = eventStatus(event);
  if (status === "draft") return <Navigate to={"/org/events/" + event.id + "/edit"} replace></Navigate>;

  const stats = eventAnalytics(event, tickets, users);
  const capacity = eventCapacity(event);
  const ended = status === "ended";
  const eventReviews = reviews.filter((r) => r.eventId === event.id);
  const salesOpen = event.salesOpen !== false;

  /* Chart: the 21 days before the event (or until today for upcoming events). */
  const chartEnd = ended || event.date < todayIso() ? addDaysIso(event.date, -1) : todayIso();
  const series = eventDailySales(tickets, event.id, chartEnd, 21);

  const share = () => {
    const url = window.location.origin + "/event/" + event.id;
    if (navigator.clipboard) navigator.clipboard.writeText(url);
    showToast("Link copied: " + url);
  };

  const duplicate = () => {
    const newId = onDuplicate(event.id);
    navigate("/org/events/" + newId + "/edit");
  };

  const cancel = () => {
    if (
      window.confirm(
        'Cancel "' + event.title + '"? ' + stats.bookings + " bookings will be cancelled and refunded. This cannot be undone.",
      )
    ) {
      onCancelEvent(event.id);
    }
  };

  const toggleSales = () => {
    onUpdateEvent(event.id, { salesOpen: !salesOpen }, salesOpen ? "Ticket sales paused." : "Ticket sales are open again.");
  };

  const performance = (
    <>
      <h2 className="section-title">Performance</h2>
      <div className="stat-grid">
        <StatTile label="Page views" icon="eye" value={formatNumber(stats.views)} hint="people opened the page"></StatTile>
        <StatTile label="Conversion" icon="trendUp" value={stats.conversion + "%"} hint={stats.bookings + " bookings"}></StatTile>
        <StatTile label="Saved" icon="heart" value={formatNumber(stats.saved)} hint="people liked the event"></StatTile>
        <StatTile label="Shares" icon="share" value={stats.shares} hint="links shared"></StatTile>
        <StatTile label="Tickets per booking" icon="ticketPlain" value={stats.perBooking} hint="average group size"></StatTile>
        <StatTile label="Cancellations" icon="x" value={stats.cancellations} hint="refunded bookings"></StatTile>
      </div>
    </>
  );

  /* ------------------------------ REPORT (past event) ------------------------------ */
  if (ended || status === "cancelled") {
    const payout = payouts.find((p) => p.orgId === organization.id && p.eventIds.includes(event.id));
    /* Past demo events have no door scans: we assume 95% of the buyers came. */
    const attended = stats.checkedIn || Math.round(stats.tickets * 0.95);
    return (
      <div className="page org-event">
        <EventHero event={event} status={status} backTo="/org/events" backLabel="Past events">
          <button type="button" className="btn btn-white btn-sm" onClick={() => window.print()}>
            <Icon name="upload" size={14}></Icon> Export report
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={duplicate}>
            <Icon name="copy" size={14}></Icon> Run it again
          </button>
        </EventHero>

        <div className="kpi-grid">
          <KpiCard
            label="Tickets sold"
            icon="ticketPlain"
            value={stats.tickets + " / " + capacity}
            footer={<ProgressBar value={stats.tickets} max={capacity}></ProgressBar>}
          ></KpiCard>
          <KpiCard
            label="Revenue"
            icon="wallet"
            value={formatTND(stats.revenue)}
            footer={<Delta value={formatTND(stats.tickets ? Math.round(stats.revenue / stats.tickets) : 0) + " per ticket"}></Delta>}
          ></KpiCard>
          <KpiCard
            label="Attendance"
            icon="user"
            value={attended}
            footer={<Delta value={percentOf(attended, stats.tickets) + "% of tickets came"}></Delta>}
          ></KpiCard>
          <KpiCard
            label="Average rating"
            icon="star"
            value={eventReviews.length ? averageRating(eventReviews).toFixed(1) : "—"}
            footer={<Delta value={eventReviews.length + " reviews"}></Delta>}
          ></KpiCard>
        </div>

        {performance}

        <div className="org-event-grid">
          <SalesPerDay series={series} note={"Sales in the 21 days before " + formatShortDate(event.date)}></SalesPerDay>
          <PaymentMethods payments={stats.payments}></PaymentMethods>
        </div>
        <div className="org-event-grid">
          <ArrivalsChart rows={arrivalsByHour(event, tickets, attended)} attended={attended}></ArrivalsChart>
          <PayoutSummary revenue={stats.revenue} feeRate={settings.platformFeeRate} payout={payout}></PayoutSummary>
        </div>
        <ReportReviews reviews={eventReviews}></ReportReviews>
      </div>
    );
  }

  /* ------------------------------ LIVE (upcoming event) ------------------------------ */
  return (
    <div className="page org-event">
      <EventHero event={event} status={status} backTo="/org" backLabel="Overview">
        <Link to={"/org/events/" + event.id + "/edit"} className="btn btn-white btn-sm">
          <Icon name="pencil" size={14}></Icon> Edit event
        </Link>
        <button type="button" className="btn btn-outline btn-sm" onClick={share}>
          <Icon name="share" size={14}></Icon> Share
        </button>
        <Link to={"/event/" + event.id} className="btn btn-outline btn-sm">
          <Icon name="external" size={14}></Icon> Public page
        </Link>
      </EventHero>

      <div className="kpi-grid">
        <KpiCard
          label="Tickets sold"
          icon="ticketPlain"
          value={stats.tickets + " / " + capacity}
          footer={<ProgressBar value={stats.tickets} max={capacity}></ProgressBar>}
        ></KpiCard>
        <KpiCard
          label="Revenue"
          icon="wallet"
          value={formatTND(stats.revenue)}
          footer={<Delta value={formatTND(stats.tickets ? Math.round(stats.revenue / stats.tickets) : 0) + " per ticket"}></Delta>}
        ></KpiCard>
        <KpiCard
          label="Starts in"
          icon="clock"
          value={formatCountdown(eventStart(event)).replace(/^in /, "")}
          footer={<Delta value={formatShortDate(event.date)}></Delta>}
        ></KpiCard>
        <KpiCard
          label="Checked in"
          icon="qr"
          value={stats.checkedIn}
          footer={<Delta value={"Opens on event day"}></Delta>}
        ></KpiCard>
      </div>

      {performance}

      <div className="org-event-grid">
        <SalesPerDay series={series} note="Last 21 days"></SalesPerDay>
        <PaymentMethods payments={stats.payments}></PaymentMethods>
      </div>

      <div className="org-event-grid wide">
        <AttendeesTable event={event} tickets={tickets} users={users}></AttendeesTable>
        <EventSideCards
          event={event}
          checkedIn={stats.checkedIn}
          capacity={capacity}
          salesOpen={salesOpen}
          onScan={() => setPopup("scan")}
          onToggleSales={toggleSales}
          onMessage={() => setPopup("message")}
          onDuplicate={duplicate}
          onCancel={cancel}
        ></EventSideCards>
      </div>

      {popup === "scan" && (
        <ScanModal
          checkedIn={stats.checkedIn}
          capacity={capacity}
          onScan={(code) => onCheckIn(event.id, code)}
          onClose={() => setPopup(null)}
        ></ScanModal>
      )}
      {popup === "message" && (
        <MessageModal
          eventTitle={event.title}
          count={stats.bookings}
          onSend={(text) => onMessage(event.id, text, stats.bookings)}
          onClose={() => setPopup(null)}
        ></MessageModal>
      )}
    </div>
  );
}

export default OrgEventPage;
