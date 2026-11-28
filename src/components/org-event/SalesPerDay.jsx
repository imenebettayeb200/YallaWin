import Panel from "../common/Panel";
import BarChart from "../dashboard/BarChart";

/* SalesPerDay — "Tickets sold per day" bar chart of one event. series: [{ date, value }] */
function SalesPerDay({ series, note }) {
  const total = series.reduce((sum, d) => sum + d.value, 0);
  return (
    <Panel title="Tickets sold per day" actions={<span className="muted small">{note}</span>} className="chart-panel">
      <p className="chart-total">
        {total} <span className="muted small">tickets in {series.length} days</span>
      </p>
      <BarChart series={series} highlight={Math.max(1, Math.round(series.length / 6))}></BarChart>
    </Panel>
  );
}

export default SalesPerDay;
