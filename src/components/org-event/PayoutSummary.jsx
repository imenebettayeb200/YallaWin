import { Link } from "react-router-dom";
import { formatShortDate, formatTND } from "../../utils";
import Panel from "../common/Panel";
import RoleBadge from "../common/RoleBadge";

/* PayoutSummary — money of a past event: total sales, YallaWin fee, net, and the payout status. */
function PayoutSummary({ revenue, feeRate, payout }) {
  const fee = payout ? payout.fee : Math.round(revenue * feeRate);
  const net = payout ? payout.net : revenue - fee;
  return (
    <Panel
      title="Payout"
      actions={payout ? <RoleBadge value={payout.status}></RoleBadge> : <RoleBadge value="pending" label="Available"></RoleBadge>}
    >
      <div className="side-facts">
        <span>Total sales</span>
        <strong>{formatTND(revenue)}</strong>
        <span>YallaWin fee ({Math.round(feeRate * 100)}%)</span>
        <strong>− {formatTND(fee)}</strong>
        <span>You receive</span>
        <strong className="payout-net">{formatTND(net)}</strong>
      </div>
      <p className="muted small">
        {payout
          ? (payout.status === "paid" ? "Paid on " : "Requested on ") + formatShortDate(payout.paidAt || payout.date, true)
          : "Not requested yet. "}
        {!payout && (
          <Link to="/org/payouts" className="link-blue">
            Request payout
          </Link>
        )}
      </p>
    </Panel>
  );
}

export default PayoutSummary;
