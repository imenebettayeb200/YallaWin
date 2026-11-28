import { formatTND, percentOf } from "../../utils";
import Panel from "../common/Panel";

/*
 * CategoryBreakdown — horizontal bars: ticket revenue per category (Music, Nightlife...).
 * rows: [{ key, label, value, tickets, color }]
 */
function CategoryBreakdown({ rows }) {
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <Panel title="Revenue by category" className="category-breakdown">
      {rows.map((row) => (
        <div key={row.key} className="cat-row">
          <div className="cat-row-head">
            <span>
              <span className="cat-dot" style={{ background: row.color }}></span> {row.label}
            </span>
            <span className="muted small">
              {formatTND(row.value)} · {percentOf(row.value, total)}%
            </span>
          </div>
          <div className="cat-bar">
            <div className="cat-bar-fill" style={{ width: (row.value / max) * 100 + "%" }}></div>
          </div>
          <span className="muted small">{row.tickets} tickets</span>
        </div>
      ))}
    </Panel>
  );
}

export default CategoryBreakdown;
