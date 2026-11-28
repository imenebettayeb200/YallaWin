import { timeAgo } from "../../utils";
import Icon from "../common/Icon";
import Panel from "../common/Panel";

/* ActivityFeed — log of what happened on the platform (admin actions, new applications...). */
function ActivityFeed({ activity, limit }) {
  const list = activity.slice(0, limit || 8);
  return (
    <Panel title="Activity log" className="activity">
      {list.length === 0 ? (
        <p className="muted small">Nothing yet.</p>
      ) : (
        <ol className="activity-list">
          {list.map((entry) => (
            <li key={entry.id}>
              <span className="activity-icon">
                <Icon name={entry.icon} size={13}></Icon>
              </span>
              <span className="activity-text">{entry.text}</span>
              <span className="activity-time">{timeAgo(entry.date)}</span>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}

export default ActivityFeed;
