import { Link, NavLink } from "react-router-dom";
import { adminNav } from "../../Data";
import { fullName } from "../../utils";
import Avatar from "../common/Avatar";
import Icon from "../common/Icon";
import Logo from "../common/Logo";

/*
 * AdminSidebar — green left menu of the admin dashboard:
 * logo "CONTROL ROOM", platform status, the admin menu (with badges), the admin account.
 */
function AdminSidebar({ user, badges, onLogout }) {
  return (
    <aside className="sidebar admin-sidebar">
      <Link to="/admin" className="sidebar-logo">
        <Logo subtitle="CONTROL ROOM"></Logo>
      </Link>

      <p className="admin-status">
        <span className="live-dot" aria-hidden="true"></span> All systems normal
      </p>

      <nav className="sidebar-nav">
        {adminNav.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.to === "/admin"} className="nav-item">
            <Icon name={item.icon} size={16}></Icon>
            <span>{item.label}</span>
            {badges[item.to] > 0 && <span className="nav-badge">{badges[item.to]}</span>}
          </NavLink>
        ))}
      </nav>

      <Link to="/" className="nav-item nav-item-subtle">
        <Icon name="external" size={15}></Icon>
        <span>Open the website</span>
      </Link>

      <div className="sidebar-account">
        <Avatar name={fullName(user)} size={32}></Avatar>
        <div className="sidebar-account-text">
          <span className="sidebar-account-name">{fullName(user)}</span>
          <span className="admin-role">
            <Icon name="shield" size={11}></Icon> {user.title || "Administrator"}
          </span>
        </div>
        <button type="button" className="icon-btn ghost" onClick={onLogout} aria-label="Sign out" title="Sign out">
          <Icon name="logout" size={16}></Icon>
        </button>
      </div>
    </aside>
  );
}

export default AdminSidebar;
