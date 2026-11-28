import { useEffect, useState } from "react";
import { adminUserTabs } from "../../Data";
import { matchesSearch } from "../../utils";
import AdminHeader from "../../components/admin/AdminHeader";
import UserRow from "../../components/admin/UserRow";
import UserDetails from "../../components/admin/UserDetails";
import PillTabs from "../../components/common/PillTabs";
import SearchInput from "../../components/common/SearchInput";
import EmptyState from "../../components/common/EmptyState";

/* Which tabs a user belongs to. */
function inTab(user, tab) {
  if (tab === "all") return true;
  if (tab === "suspended") return user.status === "suspended";
  return user.role === tab;
}

/* AdminUsers — /admin/users. Every member of YallaWin: search, filter, details, suspend, delete. */
function AdminUsers({ user, users, organizations, events, tickets, reviews, onSetStatus, onDelete }) {
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    document.title = "Users · YallaWin Admin";
    window.scrollTo(0, 0);
  }, []);

  const counts = {};
  adminUserTabs.forEach((t) => {
    counts[t.key] = users.filter((u) => inTab(u, t.key)).length;
  });

  const list = users
    .filter((u) => inTab(u, tab))
    .filter((u) =>
      matchesSearch({ title: u.firstName + " " + u.lastName, category: u.role, venue: u.email, address: u.phone }, query),
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="page admin-page">
      <AdminHeader
        eyebrow="PEOPLE"
        title="Users"
        subtitle={users.length + " members · " + counts.suspended + " suspended · click a row to see everything"}
      ></AdminHeader>
      <div className="toolbar">
        <PillTabs tabs={adminUserTabs} value={tab} counts={counts} onChange={setTab}></PillTabs>
        <SearchInput placeholder="Name, email, phone" value={query} onChange={setQuery}></SearchInput>
      </div>

      <div className="panel adm-table">
        <div className="adm-row adm-user adm-head" role="row">
          <span>Member</span>
          <span>Role</span>
          <span>Joined</span>
          <span>Bookings</span>
          <span>Status</span>
          <span></span>
        </div>
        {list.length === 0 && <EmptyState icon="user" title="No members found" text="Try another tab or search."></EmptyState>}
        {list.map((member) => {
          const bookings = tickets
            .filter((t) => t.userId === member.id)
            .sort((a, b) => b.date.localeCompare(a.date));
          const open = openId === member.id;
          return (
            <div key={member.id}>
              <UserRow
                user={member}
                bookings={bookings.length}
                open={open}
                isSelf={member.id === user.id}
                onToggle={() => setOpenId(open ? null : member.id)}
                onSetStatus={onSetStatus}
                onDelete={onDelete}
              ></UserRow>
              {open && (
                <UserDetails
                  user={member}
                  organization={organizations.find((o) => o.id === member.orgId)}
                  bookings={bookings}
                  events={events}
                  reviews={reviews.filter((r) => r.userId === member.id)}
                ></UserDetails>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default AdminUsers;
