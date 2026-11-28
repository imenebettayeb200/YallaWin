/* RoleBadge — small coloured label: Attendee, Organization, Admin, Suspended, Pending... */
const LABELS = {
  user: "Attendee",
  org: "Organization",
  admin: "Admin",
  active: "Active",
  suspended: "Suspended",
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  processing: "To pay",
  paid: "Paid",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
};

function RoleBadge({ value, label }) {
  return <span className={"role-badge role-" + value}>{label || LABELS[value] || value}</span>;
}

export default RoleBadge;
