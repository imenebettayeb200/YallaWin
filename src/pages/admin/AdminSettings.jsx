import { useEffect } from "react";
import AdminHeader from "../../components/admin/AdminHeader";
import AnnouncementCard from "../../components/admin/AnnouncementCard";
import FeesCard from "../../components/admin/FeesCard";
import AdminProfileCard from "../../components/admin/AdminProfileCard";
import PasswordForm from "../../components/settings/PasswordForm";
import Icon from "../../components/common/Icon";

/*
 * AdminSettings — /admin/settings. Settings of the whole website (announcement, fees),
 * the admin's own profile and password, and the "reset demo data" button.
 */
function AdminSettings({ user, users, settings, onUpdateSettings, onUpdateUser, onChangePassword, onResetDemo, showToast }) {
  useEffect(() => {
    document.title = "Site settings · YallaWin Admin";
    window.scrollTo(0, 0);
  }, []);

  const saveProfile = (changes) => {
    onUpdateUser(user.id, changes);
    showToast("Profile saved.");
  };

  /* PasswordForm expects true when the password was changed. */
  const savePassword = (current, next) => {
    const problem = onChangePassword(current, next);
    if (problem) {
      showToast(problem, "error");
      return false;
    }
    showToast("Password updated.");
    return true;
  };

  const reset = () => {
    if (window.confirm("Put back all the original demo data? Every change made in the app will be lost.")) onResetDemo();
  };

  return (
    <div className="page admin-page">
      <AdminHeader eyebrow="CONFIGURATION" title="Site settings" subtitle="Changes apply to the whole website right away."></AdminHeader>
      <div className="admin-settings">
        <div className="admin-settings-col">
          <AnnouncementCard settings={settings} onSave={onUpdateSettings}></AnnouncementCard>
          <FeesCard settings={settings} onSave={onUpdateSettings}></FeesCard>
        </div>
        <div className="admin-settings-col">
          <AdminProfileCard user={user} users={users} onSave={saveProfile}></AdminProfileCard>
          <PasswordForm onSubmit={savePassword}></PasswordForm>
          <section className="panel danger-zone">
            <h2 className="panel-title">Demo data</h2>
            <p className="muted small">Puts back users, events, tickets, reviews, payouts and settings from Data.js.</p>
            <button type="button" className="btn btn-outline btn-danger" onClick={reset}>
              <Icon name="trash" size={14}></Icon> Reset demo data
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}

export default AdminSettings;
