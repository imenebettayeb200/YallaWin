import Icon from "../common/Icon";

/* StatTile — small number tile of the "Performance" row (Page views, Conversion, Saved...). */
function StatTile({ label, icon, value, hint }) {
  return (
    <div className="panel stat-tile">
      <div className="stat-tile-head">
        <span>{label}</span>
        <Icon name={icon} size={14}></Icon>
      </div>
      <p className="stat-tile-value">{value}</p>
      {hint && <p className="stat-tile-hint">{hint}</p>}
    </div>
  );
}

export default StatTile;
