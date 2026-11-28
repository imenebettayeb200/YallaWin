import { useState } from "react";

/*
 * FeesCard — the money rules of the website: service fee paid by buyers (TND per ticket)
 * and the platform fee kept on organizer payouts (%). onSave({ serviceFeePerTicket, platformFeeRate }).
 */
function FeesCard({ settings, onSave }) {
  const [serviceFee, setServiceFee] = useState(String(settings.serviceFeePerTicket));
  const [platformPercent, setPlatformPercent] = useState(String(Math.round(settings.platformFeeRate * 1000) / 10));
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const fee = Number(serviceFee);
    const percent = Number(platformPercent);
    if (!Number.isFinite(fee) || fee < 0 || fee > 20) {
      setError("The service fee must be between 0 and 20 TND.");
      return;
    }
    if (!Number.isFinite(percent) || percent < 0 || percent > 30) {
      setError("The platform fee must be between 0 and 30 %.");
      return;
    }
    setError("");
    onSave(
      { serviceFeePerTicket: fee, platformFeeRate: percent / 100 },
      "Changed fees to " + fee + " TND per ticket and " + percent + "% per payout",
    );
  };

  return (
    <form className="panel form-panel" onSubmit={submit}>
      <h2 className="panel-title">Fees</h2>
      <div className="two-cols">
        <label className="field">
          <span className="field-label">Service fee per ticket (TND)</span>
          <input className="input" type="number" min="0" max="20" step="0.5" value={serviceFee} onChange={(e) => setServiceFee(e.target.value)} />
          <span className="field-hint">Paid by buyers at checkout (free tickets have no fee).</span>
        </label>
        <label className="field">
          <span className="field-label">Platform fee on payouts (%)</span>
          <input className="input" type="number" min="0" max="30" step="0.5" value={platformPercent} onChange={(e) => setPlatformPercent(e.target.value)} />
          <span className="field-hint">Kept by YallaWin when organizers request their money.</span>
        </label>
      </div>
      {error && <p className="field-error">{error}</p>}
      <button type="submit" className="btn btn-gradient">
        Save fees
      </button>
    </form>
  );
}

export default FeesCard;
