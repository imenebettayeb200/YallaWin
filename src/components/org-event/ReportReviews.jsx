import { Link } from "react-router-dom";
import { averageRating, timeAgo } from "../../utils";
import Avatar from "../common/Avatar";
import Panel from "../common/Panel";
import Stars from "../common/Stars";

/* ReportReviews — reviews of a past event: average, 5→1 bars and the latest reviews. */
function ReportReviews({ reviews }) {
  const avg = averageRating(reviews);
  const latest = [...reviews].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
  return (
    <Panel
      title={"Reviews · " + (reviews.length ? avg.toFixed(1) + " from " + reviews.length : "none yet")}
      actions={
        <Link to="/org/reviews" className="link-blue small">
          See all
        </Link>
      }
    >
      {reviews.length === 0 ? (
        <p className="muted small">Attendees can review the event now that it has ended.</p>
      ) : (
        <div className="report-reviews">
          <div className="report-score">
            <p className="report-avg">{avg.toFixed(1)}</p>
            <Stars rating={avg}></Stars>
            {[5, 4, 3, 2, 1].map((star) => {
              const count = reviews.filter((r) => r.rating === star).length;
              return (
                <div key={star} className="score-row">
                  <span>{star}</span>
                  <div className="pm-bar">
                    <div className="pm-bar-fill" style={{ width: (count / reviews.length) * 100 + "%" }}></div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="report-review-grid">
            {latest.map((r) => (
              <article key={r.id} className="report-review">
                <header>
                  <Avatar name={r.authorName} size={24}></Avatar>
                  <strong>{r.authorName}</strong>
                  <Stars rating={r.rating} size={11}></Stars>
                </header>
                <p>{r.text}</p>
                <span className="muted small">{timeAgo(r.date)}</span>
              </article>
            ))}
          </div>
        </div>
      )}
    </Panel>
  );
}

export default ReportReviews;
