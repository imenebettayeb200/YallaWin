import { paymentMethods } from "../../Data";
import { percentOf } from "../../utils";
import Panel from "../common/Panel";

/* PaymentMethods — share of tickets paid by card, D17 and at the door. payments: { card: 120, d17: 30 } */
function PaymentMethods({ payments }) {
  const total = Object.values(payments).reduce((sum, n) => sum + n, 0);
  const door = payments.door || 0;
  return (
    <Panel title="Payment methods" className="pay-methods-panel">
      {paymentMethods.map((method) => {
        const count = payments[method.key] || 0;
        const pct = percentOf(count, total);
        return (
          <div key={method.key} className="pm-row">
            <div className="pm-row-head">
              <span>{method.label}</span>
              <span className="muted small">
                {count} · {pct}%
              </span>
            </div>
            <div className="pm-bar">
              <div className="pm-bar-fill" style={{ width: pct + "%" }}></div>
            </div>
          </div>
        );
      })}
      <p className="muted small">
        {door > 0 ? door + " tickets will be paid at the door — check them in to collect the cash." : "No pay-at-door tickets."}
      </p>
    </Panel>
  );
}

export default PaymentMethods;
