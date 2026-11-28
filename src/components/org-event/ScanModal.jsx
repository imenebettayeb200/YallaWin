import { useEffect, useState } from "react";
import Icon from "../common/Icon";

/*
 * ScanModal — check guests in at the door. Type the ticket number (YW-4807) or paste the text
 * read from the QR code (YALLAWIN:YW-4807:...). onScan(code) returns an error or "".
 */
function ScanModal({ checkedIn, capacity, onScan, onClose }) {
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    const problem = onScan(code);
    setResult(problem ? { ok: false, text: problem } : { ok: true, text: "Checked in. Welcome!" });
    setCode("");
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal scan-modal" onSubmit={submit}>
        <div className="review-modal-head">
          <h2>Scan tickets</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <Icon name="x" size={16}></Icon>
          </button>
        </div>
        <div className="scan-frame" aria-hidden="true">
          <Icon name="qr" size={40}></Icon>
          <span className="scan-line"></span>
        </div>
        <p className="muted small center">Scan the guest's QR code, or type the ticket number.</p>
        <div className="cover-link-row">
          <input
            className="input"
            autoFocus
            placeholder="YW-4807"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            aria-label="Ticket number"
          />
          <button type="submit" className="btn btn-gradient btn-sm">
            Check in
          </button>
        </div>
        {result && <p className={result.ok ? "scan-result ok" : "scan-result"}>{result.text}</p>}
        <p className="scan-count">
          <strong>{checkedIn}</strong> / {capacity} checked in
        </p>
      </form>
    </div>
  );
}

export default ScanModal;
