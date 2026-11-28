import { Link } from "react-router-dom";
import { formatShortDate, formatTND } from "../../utils";
import Icon from "../common/Icon";
import RoleBadge from "../common/RoleBadge";

/*
 * UserDetails — everything about one member, opened under their UserRow:
 * contact, interests, liked events, organization, bookings and reviews.
 */
function UserDetails({ user, organization, bookings, events, reviews }) {
  const spent = bookings.filter((b) => b.status === "confirmed").reduce((sum, b) => sum + b.total, 0);
  const titleOf = (eventId) => (events.find((e) => e.id === eventId) || { title: "Deleted event" }).title;

  return (
    <div className="adm-details">
      <div className="adm-details-grid">
        <div>
          <p className="adm-label">Contact</p>
          <p>
            <Icon name="mail" size={13}></Icon> {user.email}
          </p>
          <p>
            <Icon name="user" size={13}></Icon> {user.phone || "No phone"}{" "}
            {user.phone && (user.phoneVerified ? <span className="text-green small">verified</span> : <span className="muted small">not verified</span>)}
          </p>
          <p className="muted small">Member since {formatShortDate(user.createdAt, true)}</p>
        </div>
        <div>
          <p className="adm-label">Interests</p>
          {user.interests.length ? (
            <div className="chips">
              {user.interests.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>
          ) : (
            <p className="muted small">None</p>
          )}
          <p className="adm-label">Liked events</p>
          <p className="small">{user.likes.length ? user.likes.map(titleOf).join(", ") : "None"}</p>
        </div>
        <div>
          <p className="adm-label">Numbers</p>
          <p>
            <span className="strong">{bookings.length}</span> bookings · <span className="strong">{formatTND(spent)}</span> spent
          </p>
          <p>
            <span className="strong">{reviews.length}</span> reviews written
          </p>
          {organization && (
            <>
              <p className="adm-label">Organization</p>
              <p>
                {organization.name} <RoleBadge value={organization.status}></RoleBadge>
              </p>
            </>
          )}
        </div>
      </div>

      {bookings.length > 0 && (
        <>
          <p className="adm-label">Last bookings</p>
          <ul className="adm-mini-list">
            {bookings.slice(0, 5).map((b) => (
              <li key={b.id}>
                <span className="mono">#{b.id}</span>
                <Link to={"/event/" + b.eventId}>{titleOf(b.eventId)}</Link>
                <span className="muted small">
                  {b.qty} × · {b.total === 0 ? "Free" : formatTND(b.total)} · {formatShortDate(b.date)}
                </span>
                <RoleBadge value={b.status}></RoleBadge>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export default UserDetails;
