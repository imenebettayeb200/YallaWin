import { useState } from "react";
import { isValidEmail } from "../../utils";
import Avatar from "../common/Avatar";

/* AdminProfileCard — the admin's own details (name, job title, email, phone). onSave(changes). */
function AdminProfileCard({ user, users, onSave }) {
  const [form, setForm] = useState({
    firstName: user.firstName,
    lastName: user.lastName,
    title: user.title || "",
    email: user.email,
    phone: user.phone || "",
  });
  const [error, setError] = useState("");

  const change = (key, value) => {
    setForm({ ...form, [key]: value });
    setError("");
  };

  const submit = (e) => {
    e.preventDefault();
    const email = form.email.trim().toLowerCase();
    if (form.firstName.trim().length < 2) return setError("Enter your first name.");
    if (!isValidEmail(email)) return setError("Enter a valid email address.");
    if (users.some((u) => u.email === email && u.id !== user.id)) return setError("Another account already uses this email.");
    onSave({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      title: form.title.trim(),
      email: email,
      phone: form.phone.trim(),
    });
    return undefined;
  };

  return (
    <form className="panel form-panel" onSubmit={submit}>
      <div className="adm-profile-head">
        <Avatar name={form.firstName + " " + form.lastName} size={48}></Avatar>
        <div>
          <h2 className="panel-title">Your admin profile</h2>
          <p className="muted small">Shown in the sidebar and in the activity log.</p>
        </div>
      </div>
      <div className="two-cols">
        <label className="field">
          <span className="field-label">First name</span>
          <input className="input" value={form.firstName} onChange={(e) => change("firstName", e.target.value)} />
        </label>
        <label className="field">
          <span className="field-label">Last name</span>
          <input className="input" value={form.lastName} onChange={(e) => change("lastName", e.target.value)} />
        </label>
        <label className="field">
          <span className="field-label">Job title</span>
          <input className="input" value={form.title} onChange={(e) => change("title", e.target.value)} />
        </label>
        <label className="field">
          <span className="field-label">Phone</span>
          <input className="input" value={form.phone} onChange={(e) => change("phone", e.target.value)} />
        </label>
      </div>
      <label className="field">
        <span className="field-label">Email (used to sign in)</span>
        <input className="input" type="email" value={form.email} onChange={(e) => change("email", e.target.value)} />
      </label>
      {error && <p className="field-error">{error}</p>}
      <button type="submit" className="btn btn-gradient">
        Save profile
      </button>
    </form>
  );
}

export default AdminProfileCard;
