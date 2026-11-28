import { useEffect, useState } from "react";
import { adminReviewTabs } from "../../Data";
import { averageRating, normalizeText } from "../../utils";
import AdminHeader from "../../components/admin/AdminHeader";
import AdminReviewCard from "../../components/admin/AdminReviewCard";
import PillTabs from "../../components/common/PillTabs";
import SearchInput from "../../components/common/SearchInput";
import Pagination from "../../components/common/Pagination";
import EmptyState from "../../components/common/EmptyState";

const pageSize = 8;

function inTab(review, tab) {
  if (tab === "low") return review.rating <= 2;
  if (tab === "no-reply") return !review.reply;
  return true;
}

/* AdminReviews — /admin/reviews. Moderation: read every review and remove the ones that break the rules. */
function AdminReviews({ events, reviews, onDelete }) {
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    document.title = "Reviews · YallaWin Admin";
    window.scrollTo(0, 0);
  }, []);

  const titleOf = (eventId) => (events.find((e) => e.id === eventId) || { title: "Deleted event" }).title;

  const counts = {};
  adminReviewTabs.forEach((t) => {
    counts[t.key] = reviews.filter((r) => inTab(r, t.key)).length;
  });

  const text = normalizeText(query);
  const list = reviews
    .filter((r) => inTab(r, tab))
    .filter((r) => !text || normalizeText(r.authorName + " " + r.text + " " + titleOf(r.eventId)).includes(text))
    .sort((a, b) => b.date.localeCompare(a.date));

  const pageCount = Math.max(1, Math.ceil(list.length / pageSize));
  const current = Math.min(page, pageCount);
  const visible = list.slice((current - 1) * pageSize, current * pageSize);

  return (
    <div className="page admin-page">
      <AdminHeader
        eyebrow="COMMUNITY"
        title="Reviews"
        subtitle={reviews.length + " reviews · average " + averageRating(reviews).toFixed(1) + " ★ · " + counts.low + " low ratings to check"}
      ></AdminHeader>
      <div className="toolbar">
        <PillTabs
          tabs={adminReviewTabs}
          value={tab}
          counts={counts}
          onChange={(key) => {
            setTab(key);
            setPage(1);
          }}
        ></PillTabs>
        <SearchInput
          placeholder="Author, word, event"
          value={query}
          onChange={(value) => {
            setQuery(value);
            setPage(1);
          }}
        ></SearchInput>
      </div>
      {visible.length === 0 ? (
        <div className="panel">
          <EmptyState icon="star" title="No reviews here" text="Try another tab or search."></EmptyState>
        </div>
      ) : (
        <div className="adm-review-list">
          {visible.map((review) => (
            <AdminReviewCard key={review.id} review={review} eventTitle={titleOf(review.eventId)} onDelete={onDelete}></AdminReviewCard>
          ))}
        </div>
      )}
      {list.length > pageSize && (
        <Pagination page={current} pageCount={pageCount} onChange={setPage} shown={visible.length} total={list.length}></Pagination>
      )}
    </div>
  );
}

export default AdminReviews;
