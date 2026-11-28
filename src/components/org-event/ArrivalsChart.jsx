import Panel from "../common/Panel";

/* ArrivalsChart — "On the night": guests arriving each hour after the doors open. rows: [{ hour, value }] */
function ArrivalsChart({ rows, attended }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  const peak = rows.reduce((best, r) => (r.value > best.value ? r : best), rows[0]);
  const label = (hour) => (hour % 12 === 0 ? 12 : hour % 12) + (hour < 12 ? " AM" : " PM");
  return (
    <Panel title="On the night" actions={<span className="muted small">Busiest hour: {label(peak.hour)}</span>}>
      <p className="chart-total">
        {attended} <span className="muted small">guests checked in</span>
      </p>
      <div className="arrivals">
        {rows.map((r) => (
          <div key={r.hour} className="arrival-col">
            <span className="arrival-value">{r.value}</span>
            <div className="arrival-bar" style={{ height: Math.max(4, (r.value / max) * 100) + "%" }}></div>
            <span className="arrival-hour">{label(r.hour)}</span>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export default ArrivalsChart;
