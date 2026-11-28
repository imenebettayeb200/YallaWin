import { formatShortDate, formatTND } from "../../utils";
import Icon from "../common/Icon";
import RoleBadge from "../common/RoleBadge";

/* AdminPayoutRow — one payout request: organization, events, gross, fee, net, date, status + "Mark as paid". */
function AdminPayoutRow({ payout, orgName, bankName, eventTitles, onMarkPaid }) {
  const pay = () => {
    if (window.confirm("Confirm the bank transfer of " + formatTND(payout.net) + " to " + orgName + "?")) {
      onMarkPaid(payout.id);
    }
  };

  return (
    <div className="adm-row adm-payout" role="row">
      <span>
        <span className="strong small">{orgName}</span>
        <span className="muted small">{bankName || "No bank added"}</span>
      </span>
      <span className="small">{eventTitles.join(", ")}</span>
      <span className="small">{formatTND(payout.gross)}</span>
      <span className="small muted">− {formatTND(payout.fee)}</span>
      <span className="strong small">{formatTND(payout.net)}</span>
      <span className="muted small">{formatShortDate(payout.date, true)}</span>
      <span>
        <RoleBadge value={payout.status}></RoleBadge>
      </span>
      <span className="adm-actions">
        {payout.status === "processing" && (
          <button type="button" className="btn btn-gradient btn-sm" onClick={pay}>
            <Icon name="check" size={13}></Icon> Mark as paid
          </button>
        )}
      </span>
    </div>
  );
}

export default AdminPayoutRow;
