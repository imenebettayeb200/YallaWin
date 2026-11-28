import { useEffect, useState } from "react";
import Icon from "../common/Icon";

/* MessageModal — "Message attendees": a short text sent to every buyer of the event. onSend(text). */
function MessageModal({ eventTitle, count, onSend, onClose }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = (e) => {
    e.preventDefault();
    if (text.trim().length < 10) {
      setError("Write at least 10 characters.");
      return;
    }
    onSend(text.trim());
    onClose();
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal scan-modal" onSubmit={submit}>
        <div className="review-modal-head">
          <h2>Message attendees</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <Icon name="x" size={16}></Icon>
          </button>
        </div>
        <p className="muted small">
          Sent by email to the {count} buyers of {eventTitle}.
        </p>
        <textarea
          className={error ? "input textarea input-error" : "input textarea"}
          rows={4}
          maxLength={500}
          placeholder="Doors open at 8 PM, parking is on the left of the entrance…"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setError("");
          }}
        ></textarea>
        {error && <span className="field-error">{error}</span>}
        <button type="submit" className="btn btn-gradient">
          <Icon name="message" size={14}></Icon> Send message
        </button>
      </form>
    </div>
  );
}

export default MessageModal;
