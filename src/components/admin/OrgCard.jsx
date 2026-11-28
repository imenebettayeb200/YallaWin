import { formatFileSize, formatShortDate, formatTND } from "../../utils";
import Avatar from "../common/Avatar";
import Icon from "../common/Icon";
import RoleBadge from "../common/RoleBadge";

/*
 * OrgCard — one organization in Admin › Organizations, with all its details
 * (type, city, contact, website, event types, documents, numbers) and the actions:
 * pending → Approve / Reject · approved → Verify badge on/off, Suspend · suspended/rejected → Reactivate.
 */
function OrgCard({ organization, owner, stats, onApprove, onSetStatus, onSetVerified }) {
  const org = organization;
  const documents = Object.values(org.documents || {});

  const confirmThen = (text, action) => {
    if (window.confirm(text)) action();
  };

  return (
    <article className={"panel org-card org-" + org.status}>
      <header className="org-card-head">
        <Avatar name={org.name} size={42} square></Avatar>
        <div>
          <h3>
            {org.name}{" "}
            {org.verified && (
              <span className="verified">
                <Icon name="verified" size={13}></Icon> Verified
              </span>
            )}
          </h3>
          <p className="muted small">
            {org.organizationId || "No OrganizationID yet"} · {org.type} · {org.city}
          </p>
        </div>
        <RoleBadge value={org.status}></RoleBadge>
      </header>

      {org.bio && <p className="org-bio">{org.bio}</p>}

      <dl className="org-facts">
        <div>
          <dt>Owner</dt>
          <dd>{owner ? owner.email : org.contactEmail}</dd>
        </div>
        <div>
          <dt>Website</dt>
          <dd>{org.website || "—"}</dd>
        </div>
        <div>
          <dt>Events</dt>
          <dd>{org.eventTypes.join(", ") || "—"}</dd>
        </div>
        <div>
          <dt>Joined</dt>
          <dd>{formatShortDate(org.createdAt, true)}</dd>
        </div>
        <div>
          <dt>Bank</dt>
          <dd>{org.bank && org.bank.name ? org.bank.name + " · " + org.bank.holder : "Not added"}</dd>
        </div>
      </dl>

      <div className="org-stats">
        <span>
          <strong>{stats.events}</strong> events
        </span>
        <span>
          <strong>{stats.tickets}</strong> tickets sold
        </span>
        <span>
          <strong>{formatTND(stats.revenue)}</strong> revenue
        </span>
      </div>

      {documents.length > 0 && (
        <ul className="org-docs">
          {documents.map((doc) => (
            <li key={doc.name}>
              <Icon name="file" size={13}></Icon> {doc.name} <span className="muted small">{formatFileSize(doc.size)}</span>
            </li>
          ))}
        </ul>
      )}

      <footer className="org-actions">
        {org.status === "pending" && (
          <>
            <button type="button" className="btn btn-gradient btn-sm" onClick={() => onApprove(org.id)}>
              <Icon name="check" size={14}></Icon> Approve & verify
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => confirmThen("Reject the application of " + org.name + "?", () => onSetStatus(org.id, "rejected"))}
            >
              Reject
            </button>
          </>
        )}
        {org.status === "approved" && (
          <>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onSetVerified(org.id, !org.verified)}>
              <Icon name="verified" size={14}></Icon> {org.verified ? "Remove badge" : "Give verified badge"}
            </button>
            <button
              type="button"
              className="chip-btn warn"
              onClick={() =>
                confirmThen("Suspend " + org.name + "? Its team won't be able to sign in.", () =>
                  onSetStatus(org.id, "suspended"),
                )
              }
            >
              <Icon name="lock" size={13}></Icon> Suspend
            </button>
          </>
        )}
        {org.status === "suspended" && (
          <button type="button" className="btn btn-outline btn-sm" onClick={() => onSetStatus(org.id, "approved")}>
            <Icon name="check" size={14}></Icon> Reactivate
          </button>
        )}
        {org.status === "rejected" && (
          <button type="button" className="btn btn-outline btn-sm" onClick={() => onApprove(org.id)}>
            Approve anyway
          </button>
        )}
      </footer>
    </article>
  );
}

export default OrgCard;
