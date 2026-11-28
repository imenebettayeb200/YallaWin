import { useEffect, useState } from "react";
import { adminEventTabs } from "../../Data";
import { eventStart, eventStatus, hostName, isUpcoming, matchesSearch } from "../../utils";
import AdminHeader from "../../components/admin/AdminHeader";
import AdminEventRow from "../../components/admin/AdminEventRow";
import PillTabs from "../../components/common/PillTabs";
import SearchInput from "../../components/common/SearchInput";
import Pagination from "../../components/common/Pagination";
import EmptyState from "../../components/common/EmptyState";

const pageSize = 10;

function inTab(event, tab) {
  const status = eventStatus(event);
  if (tab === "live") return event.status === "published" && isUpcoming(event);
  if (tab === "featured") return Boolean(event.featured);
  if (tab === "drafts") return status === "draft";
  if (tab === "past") return status === "ended";
  return true;
}

/* AdminEvents — /admin/events. Every event of every host: feature, hide, publish, delete. */
function AdminEvents({ users, organizations, events, onToggleFeatured, onSetVisibility, onDelete }) {
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    document.title = "Events · YallaWin Admin";
    window.scrollTo(0, 0);
  }, []);

  const counts = {};
  adminEventTabs.forEach((t) => {
    counts[t.key] = events.filter((e) => inTab(e, t.key)).length;
  });

  /* Soonest upcoming first, then the most recent past events. */
  const list = events
    .filter((e) => inTab(e, tab) && matchesSearch(e, query))
    .sort((a, b) => {
      const upA = isUpcoming(a) ? 0 : 1;
      const upB = isUpcoming(b) ? 0 : 1;
      if (upA !== upB) return upA - upB;
      const timeA = a.date ? eventStart(a).getTime() : 0;
      const timeB = b.date ? eventStart(b).getTime() : 0;
      return upA === 0 ? timeA - timeB : timeB - timeA;
    });

  const pageCount = Math.max(1, Math.ceil(list.length / pageSize));
  const current = Math.min(page, pageCount);
  const visible = list.slice((current - 1) * pageSize, current * pageSize);

  return (
    <div className="page admin-page">
      <AdminHeader
        eyebrow="CATALOGUE"
        title="Events"
        subtitle={counts.live + " on sale · " + counts.featured + " pinned to Top picks (★)"}
      ></AdminHeader>
      <div className="toolbar">
        <PillTabs
          tabs={adminEventTabs}
          value={tab}
          counts={counts}
          onChange={(key) => {
            setTab(key);
            setPage(1);
          }}
        ></PillTabs>
        <SearchInput
          placeholder="Title, venue, artist"
          value={query}
          onChange={(value) => {
            setQuery(value);
            setPage(1);
          }}
        ></SearchInput>
      </div>
      <div className="panel adm-table">
        <div className="adm-row adm-event adm-head" role="row">
          <span>Event</span>
          <span>Date</span>
          <span>Sold</span>
          <span>Revenue</span>
          <span>Status</span>
          <span></span>
        </div>
        {visible.length === 0 && <EmptyState icon="calendar" title="No events here" text="Try another tab or search."></EmptyState>}
        {visible.map((event) => (
          <AdminEventRow
            key={event.id}
            event={event}
            hostName={hostName(event, organizations, users)}
            onToggleFeatured={onToggleFeatured}
            onSetVisibility={onSetVisibility}
            onDelete={onDelete}
          ></AdminEventRow>
        ))}
        {list.length > pageSize && (
          <Pagination page={current} pageCount={pageCount} onChange={setPage} shown={visible.length} total={list.length}></Pagination>
        )}
      </div>
    </div>
  );
}

export default AdminEvents;
