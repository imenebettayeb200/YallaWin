import { Link } from "react-router-dom";
import Icon from "../common/Icon";
import Panel from "../common/Panel";

/*
 * AttentionQueue — "Needs your attention" list of the Control room.
 * items: [{ id, icon, title, text, to, tone }] — tone "urgent" shows an amber dot.
 */
function AttentionQueue({ items }) {
  return (
    <Panel title="Needs your attention" className="attention">
      {items.length === 0 ? (
        <p className="attention-clear">
          <Icon name="check" size={16}></Icon> Inbox zero — nothing is waiting for you.
        </p>
      ) : (
        <ul className="attention-list">
          {items.map((item) => (
            <li key={item.id}>
              <Link to={item.to} className="attention-item">
                <span className={item.tone === "urgent" ? "attention-icon urgent" : "attention-icon"}>
                  <Icon name={item.icon} size={15}></Icon>
                </span>
                <span className="attention-text">
                  <span className="strong">{item.title}</span>
                  <span className="muted small">{item.text}</span>
                </span>
                <Icon name="chevronRight" size={15}></Icon>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

export default AttentionQueue;
