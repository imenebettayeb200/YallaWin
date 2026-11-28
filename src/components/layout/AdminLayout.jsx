import { Navigate, Outlet } from "react-router-dom";
import AdminSidebar from "../admin/AdminSidebar";

/*
 * AdminLayout — frame of the ADMIN dashboard (green theme): AdminSidebar + the current page.
 * It protects /admin: only a signed-in user with role "admin" can enter.
 * badges = small numbers in the menu (things waiting for the admin).
 */
function AdminLayout({ user, organizations, payouts, reviews, onLogout }) {
  if (!user) return <Navigate to="/login" replace></Navigate>;
  if (user.role !== "admin") return <Navigate to="/" replace></Navigate>;

  const badges = {
    "/admin/organizations": organizations.filter((o) => o.status === "pending").length,
    "/admin/payouts": payouts.filter((p) => p.status === "processing").length,
    "/admin/reviews": reviews.filter((r) => r.rating <= 2).length,
  };

  return (
    <div className="dash admin-theme">
      <AdminSidebar user={user} badges={badges} onLogout={onLogout}></AdminSidebar>
      <main className="dash-main">
        <Outlet></Outlet>
      </main>
    </div>
  );
}

export default AdminLayout;
