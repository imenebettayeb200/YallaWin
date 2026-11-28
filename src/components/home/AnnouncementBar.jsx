import { useState } from "react";
import Icon from "../common/Icon";

/*
 * AnnouncementBar — message written by the YallaWin admin (Admin › Site settings),
 * shown at the top of the home page. The visitor can close it for this visit.
 */
function AnnouncementBar({ settings }) {
  const [closed, setClosed] = useState(false);
  if (!settings || !settings.announcementOn || !settings.announcement.trim() || closed) return null;

  return (
    <div className="announcement" role="status">
      <Icon name="sparkle" size={14}></Icon>
      <p>{settings.announcement}</p>
      <button type="button" className="announcement-close" onClick={() => setClosed(true)} aria-label="Close">
        <Icon name="x" size={13}></Icon>
      </button>
    </div>
  );
}

export default AnnouncementBar;
