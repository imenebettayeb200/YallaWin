/* AdminHeader — title, subtitle and buttons (children) at the top of every admin page. */
function AdminHeader({ eyebrow, title, subtitle, children }) {
  return (
    <header className="page-header admin-header">
      <div>
        {eyebrow && <p className="admin-eyebrow">{eyebrow}</p>}
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      {children && <div className="page-actions">{children}</div>}
    </header>
  );
}

export default AdminHeader;
