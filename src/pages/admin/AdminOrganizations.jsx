import { useEffect, useState } from "react";
import { adminOrgTabs } from "../../Data";
import { matchesSearch } from "../../utils";
import AdminHeader from "../../components/admin/AdminHeader";
import OrgCard from "../../components/admin/OrgCard";
import PillTabs from "../../components/common/PillTabs";
import SearchInput from "../../components/common/SearchInput";
import EmptyState from "../../components/common/EmptyState";

/* AdminOrganizations — /admin/organizations. Approve, verify, suspend the organizations. */
function AdminOrganizations({ users, organizations, events, tickets, onApprove, onSetStatus, onSetVerified }) {
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    document.title = "Organizations · YallaWin Admin";
    window.scrollTo(0, 0);
  }, []);

  const counts = {};
  adminOrgTabs.forEach((t) => {
    counts[t.key] = organizations.filter((o) => t.key === "all" || o.status === t.key).length;
  });

  /* Pending applications first, then by name. */
  const list = organizations
    .filter((o) => tab === "all" || o.status === tab)
    .filter((o) => matchesSearch({ title: o.name, category: o.type, venue: o.city, address: o.contactEmail }, query))
    .sort((a, b) => (a.status === "pending" ? -1 : 0) - (b.status === "pending" ? -1 : 0) || a.name.localeCompare(b.name));

  const statsOf = (org) => {
    const ids = events.filter((e) => e.orgId === org.id).map((e) => e.id);
    const sold = tickets.filter((t) => ids.includes(t.eventId) && t.status === "confirmed");
    return {
      events: ids.length,
      tickets: sold.reduce((sum, t) => sum + t.qty, 0),
      revenue: sold.reduce((sum, t) => sum + t.price * t.qty, 0),
    };
  };

  return (
    <div className="page admin-page">
      <AdminHeader
        eyebrow="PARTNERS"
        title="Organizations"
        subtitle={counts.approved + " approved · " + counts.pending + " waiting for review"}
      ></AdminHeader>
      <div className="toolbar">
        <PillTabs tabs={adminOrgTabs} value={tab} counts={counts} onChange={setTab}></PillTabs>
        <SearchInput placeholder="Name, city, email" value={query} onChange={setQuery}></SearchInput>
      </div>
      {list.length === 0 ? (
        <div className="panel">
          <EmptyState icon="building" title="No organizations here" text="Try another tab or search."></EmptyState>
        </div>
      ) : (
        <div className="org-grid">
          {list.map((org) => (
            <OrgCard
              key={org.id}
              organization={org}
              owner={users.find((u) => u.id === org.ownerId)}
              stats={statsOf(org)}
              onApprove={onApprove}
              onSetStatus={onSetStatus}
              onSetVerified={onSetVerified}
            ></OrgCard>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminOrganizations;
