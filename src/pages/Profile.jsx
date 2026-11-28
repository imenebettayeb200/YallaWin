import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { profileSections } from "../Data";
import { fullName, isValidEmail } from "../utils";
import Background from "../components/layout/Background";
import Navbar from "../components/layout/Navbar";
import Avatar from "../components/common/Avatar";
import InterestPicker from "../components/auth/InterestPicker";
import SaveHeader from "../components/settings/SaveHeader";
import SettingsNav from "../components/settings/SettingsNav";
import SettingsSection from "../components/settings/SettingsSection";
import ProfilePhotoSection from "../components/settings/ProfilePhotoSection";
import PersonalSection from "../components/settings/PersonalSection";
import ContactSection from "../components/settings/ContactSection";
import PayoutSection from "../components/settings/PayoutSection";
import SecuritySection from "../components/settings/SecuritySection";
import DangerSection from "../components/settings/DangerSection";

/* The values of the form, read from the user. */
function formFrom(user) {
  const payout = user.payout || {};
  return {
    photo: user.photo || "",
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username || user.firstName.toLowerCase().replace(/[^a-z0-9]/g, ""),
    birthDate: user.birthDate || "",
    city: user.city || "",
    bio: user.bio || "",
    email: user.email,
    phone: user.phone || "",
    interests: user.interests || [],
    payout: {
      holder: payout.holder || fullName(user),
      bank: payout.bank || "",
      rib: payout.rib || "",
      schedule: payout.schedule || "event",
    },
  };
}

/*
 * Profile — /profile, "Your profile" (Figma): left card with the menu + sections
 * Profile photo · Personal information · Contact details · Interests · Payouts · Security · Delete account.
 */
function Profile({ user, users, events, settings, onLogout, onUpdateUser, onChangePassword, onDeleteAccount, showToast }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(user ? formFrom(user) : null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    document.title = "Your profile · YallaWin";
    window.scrollTo(0, 0);
  }, []);

  if (!user) return <Navigate to="/login" replace></Navigate>;
  if (user.role === "org") return <Navigate to="/org/settings" replace></Navigate>;
  if (user.role === "admin") return <Navigate to="/admin/settings" replace></Navigate>;

  const original = formFrom(user);
  const dirty = JSON.stringify(form) !== JSON.stringify(original);
  const phoneVerified = form.phone.trim() === (user.phone || "") && Boolean(user.phoneVerified);

  const change = (key, value) => {
    setForm({ ...form, [key]: value });
    setErrors({ ...errors, [key]: "" });
  };

  const changePayout = (key, value) => {
    setForm({ ...form, payout: { ...form.payout, [key]: value } });
  };

  const save = () => {
    const found = {};
    const email = form.email.trim().toLowerCase();
    if (form.firstName.trim().length < 2) found.firstName = "Enter your first name.";
    if (form.lastName.trim().length < 2) found.lastName = "Enter your last name.";
    if (form.username.length < 3) found.username = "At least 3 letters or numbers.";
    else if (users.some((u) => u.id !== user.id && u.username === form.username)) found.username = "This username is taken.";
    if (!isValidEmail(email)) found.email = "Enter a valid email address.";
    else if (users.some((u) => u.id !== user.id && u.email === email)) found.email = "Another account uses this email.";
    setErrors(found);
    if (Object.keys(found).length > 0) {
      showToast("Please fix the highlighted fields.", "error");
      return;
    }
    onUpdateUser(user.id, {
      photo: form.photo,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      username: form.username,
      birthDate: form.birthDate,
      city: form.city.trim(),
      bio: form.bio.trim(),
      email: email,
      phone: form.phone.trim(),
      phoneVerified: phoneVerified,
      interests: form.interests,
      payout: { ...form.payout, holder: form.payout.holder.trim(), bank: form.payout.bank.trim(), rib: form.payout.rib.trim() },
    });
    showToast("Profile saved.");
  };

  /* Demo: a real app would send an SMS code before marking the phone as verified. */
  const verifyPhone = () => {
    if (form.phone.replace(/\D/g, "").length < 8) {
      showToast("Add a phone number first (8 digits or more).", "error");
      return;
    }
    onUpdateUser(user.id, { phone: form.phone.trim(), phoneVerified: true });
    showToast("Phone number verified ✔ You can now sell paid tickets.");
  };

  const deleteAccount = () => {
    if (window.confirm("Delete your account? Your profile is removed for good. This cannot be undone.")) {
      onDeleteAccount(user.id);
      navigate("/", { replace: true });
    }
  };

  return (
    <div className="home-page">
      <Background></Background>
      <Navbar user={user} events={events} onLogout={onLogout}></Navbar>
      <main className="going-page settings-page">
        <SaveHeader title="Your profile" dirty={dirty} onDiscard={() => setForm(original)} onSave={save}></SaveHeader>
        <div className="settings-layout">
          <SettingsNav sections={profileSections}>
            <div className="settings-nav-user">
              <Avatar name={form.firstName + " " + form.lastName} size={38} photo={form.photo}></Avatar>
              <span>
                <span className="strong small">{form.firstName + " " + form.lastName}</span>
                <span className="muted small">@{form.username}</span>
              </span>
            </div>
          </SettingsNav>
          <div className="settings-main">
            <ProfilePhotoSection
              name={form.firstName + " " + form.lastName}
              photo={form.photo}
              onChange={(photo) => change("photo", photo)}
              onError={(message) => showToast(message, "error")}
            ></ProfilePhotoSection>
            <PersonalSection form={form} errors={errors} onChange={change}></PersonalSection>
            <ContactSection form={form} errors={errors} phoneVerified={phoneVerified} onChange={change} onVerifyPhone={verifyPhone}></ContactSection>
            <SettingsSection id="interests" title="Interests" subtitle="We use these to suggest events on your home page.">
              <InterestPicker label="Pick as many as you like" value={form.interests} onChange={(value) => change("interests", value)}></InterestPicker>
            </SettingsSection>
            <PayoutSection
              subtitle="Where money from the events you host is sent."
              value={form.payout}
              onChange={changePayout}
              showHolder
              verifiedBox={
                <div className={user.phoneVerified ? "verify-box ok" : "verify-box"}>
                  <div>
                    <p className="strong">{user.phoneVerified ? "Identity verified" : "Identity not verified"}</p>
                    <p className="small">
                      {user.phoneVerified ? "You can sell paid tickets for your events." : "Verify your phone number to sell paid tickets."}
                    </p>
                  </div>
                </div>
              }
              note={"YallaWin keeps a " + Math.round(settings.platformFeeRate * 100) + "% fee on paid tickets. Free events have no fee."}
            ></PayoutSection>
            <SecuritySection
              subtitle="Keep your account safe."
              twoStep={user.twoStep !== false}
              twoStepText="Ask for a code from your email when you sign in."
              onChangePassword={onChangePassword}
              onToggleTwoStep={(on) => {
                onUpdateUser(user.id, { twoStep: on });
                showToast(on ? "Two-step verification is on." : "Two-step verification is off.");
              }}
            ></SecuritySection>
            <DangerSection
              id="delete"
              title="Delete account"
              text="This permanently removes your profile. Past bookings stay anonymous in the organizers' reports."
              buttonLabel="Delete my account"
              onClick={deleteAccount}
            ></DangerSection>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Profile;
