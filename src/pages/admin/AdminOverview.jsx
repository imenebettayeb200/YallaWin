import { useEffect } from "react";
import { Link } from "react-router-dom";
import { categories } from "../../Data";
import {
  eventStatus,
  formatLongDate,
  formatNumber,
  formatTND,
  percentChange,
  themeFor,
  todayIso,
} from "../../utils";
import AdminHeader from "../../components/admin/AdminHeader";
import AttentionQueue from "../../components/admin/AttentionQueue";
import ActivityFeed from "../../components/admin/ActivityFeed";
import CategoryBreakdown from "../../components/admin/CategoryBreakdown";
import KpiCard from "../../components/dashboard/KpiCard";
import TicketSalesChart from "../../components/dashboard/TicketSalesChart";
import Delta from "../../components/common/Delta";
import Icon from "../../components/common/Icon";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/*
 * AdminOverview — /admin, the "Control room": numbers of the whole platform,
 * what needs the admin's attention, ticket sales, revenue by category and the activity log.
 */
function AdminOverview({ user, users, organizations, events, tickets, reviews, payouts, settings, activity }) {
  useEffect(() => {
    document.title = "Control room · YallaWin Admin";
    window.scrollTo(0, 0);
  }, []);

  const sales = tickets.filter((t) => t.status === "confirmed");
  const gross = sales.reduce((sum, t) => sum + t.price * t.qty, 0);
  const serviceFees = sales.reduce((sum, t) => sum + (t.fee || 0), 0);
  const payoutFees = payouts.reduce((sum, p) => sum + p.fee, 0);
  const ticketCount = sales.reduce((sum, t) => sum + t.qty, 0);

  /* Members who joined in the last 30 days vs. the 30 days before. */
  const daysAgo = (iso) => (new Date(todayIso()) - new Date(iso)) / 86400000;
  const newMembers = users.filter((u) => daysAgo(u.createdAt) <= 30).length;
  const prevMembers = users.filter((u) => daysAgo(u.createdAt) > 30 && daysAgo(u.createdAt) <= 60).length;

  const pendingOrgs = organizations.filter((o) => o.status === "pending");
  const toPay = payouts.filter((p) => p.status === "processing");
  const lowReviews = reviews.filter((r) => r.rating <= 2);
  const soldOut = events.filter((e) => eventStatus(e) === "sold_out");
  const suspended = users.filter((u) => u.status === "suspended");

  const attention = [];
  if (pendingOrgs.length > 0) {
    attention.push({
      id: "orgs",
      icon: "building",
      tone: "urgent",
      title: pendingOrgs.length + " organization" + (pendingOrgs.length > 1 ? "s" : "") + " waiting for approval",
      text: pendingOrgs.map((o) => o.name).join(", "),
      to: "/admin/organizations",
    });
  }
  if (toPay.length > 0) {
    attention.push({
      id: "payouts",
      icon: "payouts",
      tone: "urgent",
      title: formatTND(toPay.reduce((sum, p) => sum + p.net, 0)) + " to pay to organizers",
      text: toPay.length + " payout request" + (toPay.length > 1 ? "s" : ""),
      to: "/admin/payouts",
    });
  }
  if (lowReviews.length > 0) {
    attention.push({
      id: "reviews",
      icon: "star",
      title: lowReviews.length + " low review" + (lowReviews.length > 1 ? "s" : "") + " (1–2 stars)",
      text: "Check they follow the community rules",
      to: "/admin/reviews",
    });
  }
  if (soldOut.length > 0) {
    attention.push({
      id: "soldout",
      icon: "ticketPlain",
      title: soldOut.length + " event" + (soldOut.length > 1 ? "s" : "") + " sold out",
      text: soldOut.map((e) => e.title).join(", "),
      to: "/admin/events",
    });
  }
  if (suspended.length > 0) {
    attention.push({
      id: "suspended",
      icon: "lock",
      title: suspended.length + " suspended account" + (suspended.length > 1 ? "s" : ""),
      text: "Review them from time to time",
      to: "/admin/users",
    });
  }

  /* Ticket revenue for each category. */
  const categoryRows = categories
    .map((category) => {
      const ids = events.filter((e) => e.category === category).map((e) => e.id);
      const list = sales.filter((t) => ids.includes(t.eventId));
      return {
        key: category,
        label: category,
        color: themeFor(category).to,
        value: list.reduce((sum, t) => sum + t.price * t.qty, 0),
        tickets: list.reduce((sum, t) => sum + t.qty, 0),
      };
    })
    .sort((a, b) => b.value - a.value);

  const live = events.filter((e) => e.status === "published" && ["on_sale", "almost_full"].includes(eventStatus(e)));

  return (
    <div className="page admin-page">
      <AdminHeader
        eyebrow="CONTROL ROOM"
        title={greeting() + ", " + user.firstName}
        subtitle={formatLongDate(todayIso()) + " · Everything happening on YallaWin, in one place."}
      >
        <Link to="/admin/events" className="btn btn-outline">
          <Icon name="calendar" size={15}></Icon> {live.length} events on sale
        </Link>
        <Link to="/admin/settings" className="btn btn-gradient">
          <Icon name="sliders" size={15}></Icon> Site settings
        </Link>
      </AdminHeader>

      {settings.announcementOn && (
        <p className="admin-live-banner">
          <Icon name="sparkle" size={14}></Icon> Live on the home page: “{settings.announcement}”
        </p>
      )}

      <div className="kpi-grid">
        <KpiCard
          label="Gross ticket sales"
          icon="wallet"
          value={formatTND(gross)}
          footer={<Delta value={formatNumber(ticketCount) + " tickets"}></Delta>}
        ></KpiCard>
        <KpiCard
          label="YallaWin earnings"
          icon="payouts"
          value={formatTND(serviceFees + payoutFees)}
          footer={<Delta value={"fees " + settings.serviceFeePerTicket + " TND + " + settings.platformFeeRate * 100 + "%"}></Delta>}
        ></KpiCard>
        <KpiCard
          label="Members"
          icon="user"
          value={formatNumber(users.length)}
          footer={<Delta value={percentChange(newMembers, prevMembers)} suffix={"· " + newMembers + " new in 30 days"}></Delta>}
        ></KpiCard>
        <KpiCard
          label="Organizations"
          icon="building"
          value={organizations.filter((o) => o.status === "approved").length}
          footer={<Delta value={pendingOrgs.length + " pending"}></Delta>}
        ></KpiCard>
      </div>

      <div className="overview-grid">
        <TicketSalesChart sales={sales}></TicketSalesChart>
        <AttentionQueue items={attention}></AttentionQueue>
      </div>

      <div className="admin-two">
        <CategoryBreakdown rows={categoryRows}></CategoryBreakdown>
        <ActivityFeed activity={activity}></ActivityFeed>
      </div>
    </div>
  );
}

export default AdminOverview;
