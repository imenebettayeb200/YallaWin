import { useEffect, useState } from "react";
import { adminPayoutTabs } from "../../Data";
import { formatTND } from "../../utils";
import AdminHeader from "../../components/admin/AdminHeader";
import AdminPayoutRow from "../../components/admin/AdminPayoutRow";
import KpiCard from "../../components/dashboard/KpiCard";
import PillTabs from "../../components/common/PillTabs";
import EmptyState from "../../components/common/EmptyState";

/* AdminPayouts — /admin/payouts. Money sent to organizers: see requests and mark them as paid. */
function AdminPayouts({ organizations, events, payouts, settings, onMarkPaid }) {
  const [tab, setTab] = useState("all");

  useEffect(() => {
    document.title = "Payouts · YallaWin Admin";
    window.scrollTo(0, 0);
  }, []);

  const counts = {};
  adminPayoutTabs.forEach((t) => {
    counts[t.key] = payouts.filter((p) => t.key === "all" || p.status === t.key).length;
  });

  const list = payouts
    .filter((p) => tab === "all" || p.status === tab)
    .sort((a, b) => (a.status === "processing" ? -1 : 0) - (b.status === "processing" ? -1 : 0) || b.date.localeCompare(a.date));

  const sum = (items, key) => items.reduce((total, p) => total + p[key], 0);
  const toPay = payouts.filter((p) => p.status === "processing");
  const paid = payouts.filter((p) => p.status === "paid");

  return (
    <div className="page admin-page">
      <AdminHeader
        eyebrow="MONEY"
        title="Payouts"
        subtitle={"Organizers get their ticket revenue minus the " + settings.platformFeeRate * 100 + "% platform fee."}
      ></AdminHeader>
      <div className="kpi-grid kpi-grid-3">
        <KpiCard label="To pay now" icon="payouts" value={formatTND(sum(toPay, "net"))}></KpiCard>
        <KpiCard label="Paid to organizers" icon="wallet" value={formatTND(sum(paid, "net"))}></KpiCard>
        <KpiCard label="Platform fees kept" icon="trendUp" value={formatTND(sum(payouts, "fee"))}></KpiCard>
      </div>
      <div className="toolbar">
        <PillTabs tabs={adminPayoutTabs} value={tab} counts={counts} onChange={setTab}></PillTabs>
      </div>
      <div className="panel adm-table">
        <div className="adm-row adm-payout adm-head" role="row">
          <span>Organization</span>
          <span>Events</span>
          <span>Gross</span>
          <span>Fee</span>
          <span>Net</span>
          <span>Requested</span>
          <span>Status</span>
          <span></span>
        </div>
        {list.length === 0 && <EmptyState icon="payouts" title="Nothing here" text="No payouts in this tab."></EmptyState>}
        {list.map((payout) => {
          const org = organizations.find((o) => o.id === payout.orgId);
          return (
            <AdminPayoutRow
              key={payout.id}
              payout={payout}
              orgName={org ? org.name : "Deleted organization"}
              bankName={org && org.bank ? org.bank.name : ""}
              eventTitles={payout.eventIds.map((id) => (events.find((e) => e.id === id) || { title: "Deleted event" }).title)}
              onMarkPaid={onMarkPaid}
            ></AdminPayoutRow>
          );
        })}
      </div>
    </div>
  );
}

export default AdminPayouts;
