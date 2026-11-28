import { formatShortDate, fullName } from "../../utils";
import Avatar from "../common/Avatar";
import Icon from "../common/Icon";
import RoleBadge from "../common/RoleBadge";

/*
 * UserRow — one member in Admin › Users: avatar, name, email, role, joined, bookings, status,
 * and the actions. Clicking the row opens/closes the details (onToggle).
 * isSelf: the signed-in admin (can't suspend or delete themself).
 */
function UserRow({ user, bookings, open, isSelf, onToggle, onSetStatus, onDelete }) {
  const name = fullName(user);
  const suspended = user.status === "suspended";
  const protectedAccount = isSelf || user.role === "admin";

  const suspend = (e) => {
    e.stopPropagation();
    const next = suspended ? "active" : "suspended";
    if (next === "active" || window.confirm("Suspend " + name + "? They won't be able to sign in.")) {
      onSetStatus(user.id, next);
    }
  };

  const remove = (e) => {
    e.stopPropagation();
    if (window.confirm("Delete the account of " + name + "? This cannot be undone.")) onDelete(user.id);
  };

  return (
    <div className={open ? "adm-row adm-user open" : "adm-row adm-user"} onClick={onToggle} role="row">
      <span className="adm-person">
        <Avatar name={name} size={34}></Avatar>
        <span>
          <span className="strong">
            {name} {isSelf && <span className="muted small">(you)</span>}
          </span>
          <span className="muted small">{user.email}</span>
        </span>
      </span>
      <span>
        <RoleBadge value={user.role}></RoleBadge>
      </span>
      <span className="muted small">{formatShortDate(user.createdAt, true)}</span>
      <span>{bookings}</span>
      <span>
        <RoleBadge value={suspended ? "suspended" : "active"}></RoleBadge>
      </span>
      <span className="adm-actions">
        {!protectedAccount && (
          <button type="button" className={suspended ? "chip-btn" : "chip-btn warn"} onClick={suspend}>
            <Icon name={suspended ? "check" : "lock"} size={13}></Icon> {suspended ? "Reactivate" : "Suspend"}
          </button>
        )}
        {!protectedAccount && user.role === "user" && (
          <button type="button" className="chip-btn danger" onClick={remove} aria-label={"Delete " + name}>
            <Icon name="trash" size={13}></Icon>
          </button>
        )}
        <Icon name={open ? "chevronDown" : "chevronRight"} size={15}></Icon>
      </span>
    </div>
  );
}

export default UserRow;
