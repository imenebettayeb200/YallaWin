import { Link, NavLink } from "react-router-dom";
import { userNav } from "../../Data";
import Icon from "../common/Icon";
import Logo from "../common/Logo";
import NavSearch from "./NavSearch";
import UserMenu from "./UserMenu";
import MobileTabBar from "./MobileTabBar";

/*
 * Navbar — top bar of the attendee pages: logo · Home / Going To / My Events · search · account.
 * The search box (NavSearch) is shown on every page that gives the events list.
 * The home page also gives search + onSearch so its "All events" grid follows the text.
 * On phones the links move to the bottom tab bar (MobileTabBar).
 */
function Navbar({ user, events, onLogout, search, onSearch }) {
  return (
    <>
      <header className="home-nav">
        <Link to="/" aria-label="YallaWin home">
          <Logo className="home-logo"></Logo>
        </Link>

        <nav className="home-tabs">
          {userNav.map((item) => (
            <NavLink key={item.to} to={item.to} end>
              <Icon name={item.icon} size={13}></Icon> {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="home-nav-right">
          {events && <NavSearch events={events} value={search} onChange={onSearch}></NavSearch>}
          {user && user.role === "org" && (
            <Link to="/org" className="btn btn-gradient btn-nav">
              Dashboard <Icon name="arrowRight" size={14}></Icon>
            </Link>
          )}
          {user && user.role === "admin" && (
            <Link to="/admin" className="btn btn-admin btn-nav">
              <Icon name="shield" size={14}></Icon> Admin
            </Link>
          )}
          {user ? (
            <UserMenu user={user} onLogout={onLogout}></UserMenu>
          ) : (
            <>
              <Link to="/login" className="btn btn-white btn-nav">
                Sign in
              </Link>
              <Link to="/register" className="btn btn-outline btn-nav hide-mobile">
                Create account
              </Link>
            </>
          )}
        </div>
      </header>
      <MobileTabBar></MobileTabBar>
    </>
  );
}

export default Navbar;
