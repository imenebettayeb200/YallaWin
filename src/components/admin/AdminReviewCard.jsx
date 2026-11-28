import { formatShortDate } from "../../utils";
import Icon from "../common/Icon";
import Stars from "../common/Stars";

/* AdminReviewCard — one review in Admin › Reviews (stars, author, event, text, host reply) + Remove. */
function AdminReviewCard({ review, eventTitle, onDelete }) {
  const remove = () => {
    if (window.confirm("Remove this review by " + review.authorName + "? It will disappear from the website.")) {
      onDelete(review.id);
    }
  };

  return (
    <article className={review.rating <= 2 ? "panel adm-review low" : "panel adm-review"}>
      <header>
        <Stars rating={review.rating}></Stars>
        <span className="strong">{review.authorName}</span>
        <span className="muted small">
          on {eventTitle} · {formatShortDate(review.date, true)}
        </span>
        <button type="button" className="chip-btn danger" onClick={remove}>
          <Icon name="trash" size={13}></Icon> Remove
        </button>
      </header>
      <p>{review.text}</p>
      {review.tags.length > 0 && (
        <div className="chips">
          {review.tags.map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </div>
      )}
      {review.reply ? (
        <p className="adm-reply">
          <Icon name="message" size={12}></Icon> Host replied: {review.reply.text}
        </p>
      ) : (
        <p className="muted small">No reply from the host yet.</p>
      )}
    </article>
  );
}

export default AdminReviewCard;
