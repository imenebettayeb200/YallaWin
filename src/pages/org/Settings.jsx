import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { orgSettingsSections } from "../../Data";
import { isUpcoming, isValidEmail } from "../../utils";
import SaveHeader from "../../components/settings/SaveHeader";
import SettingsNav from "../../components/settings/SettingsNav";
import OrgBrandingSection from "../../components/settings/OrgBrandingSection";
import OrgDetailsSection from "../../components/settings/OrgDetailsSection";
import OrgContactSection from "../../components/settings/OrgContactSection";
import OrgVerificationSection from "../../components/settings/OrgVerificationSection";
import PayoutSection from "../../components/settings/PayoutSection";
import SecuritySection from "../../components/settings/SecuritySection";
import DangerSection from "../../components/settings/DangerSection";

/* The values of the form, read from the organization. */
function formFrom(org) {
  const bank = org.bank || {};
  return {
    logo: org.logo || "",
    cover: org.cover || "",
    name: org.name,
    type: org.type || "company",
    bio: org.bio || "",
    website: org.website || "",
    instagram: org.instagram || "",
    eventTypes: org.eventTypes || [],
    contactEmail: org.contactEmail || "",
    phone: org.phone || "",
    address: org.address || "",
    postcode: org.postcode || "",
    defaultCapacity: String(org.defaultCapacity || 100),
    legalName: org.legalName || "",
    taxId: org.taxId || "",
    payout: { holder: bank.holder || "", bank: bank.name || "", rib: bank.rib || "", schedule: org.payoutSchedule || "event" },
  };
}

/*
 * Settings — /org/settings, "Organization profile" (Figma): left menu + sections
 * Logo and cover · Organization details · Contact and location · Verification · Payouts · Security · Deactivate.
 * One form in useState; "Save changes" and "Discard changes" are active only when something changed.
 */
function Settings({ user, organization, events, tickets, onUpdateOrganization, onUpdateUser, onChangePassword, onDeactivate, showToast }) {
  const navigate = useNavigate();
  const original = formFrom(organization);
  const [form, setForm] = useState(original);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    document.title = "Organization profile · YallaWin";
    window.scrollTo(0, 0);
  }, []);

  const dirty = JSON.stringify(form) !== JSON.stringify(original);

  const change = (key, value) => {
    setForm({ ...form, [key]: value });
    setErrors({ ...errors, [key]: "" });
  };

  const changePayout = (key, value) => {
    setForm({ ...form, payout: { ...form.payout, [key]: value } });
  };

  const save = () => {
    const found = {};
    if (form.name.trim().length < 2) found.name = "Enter the name of your organization.";
    if (!isValidEmail(form.contactEmail.trim())) found.contactEmail = "Enter a valid email address.";
    const capacity = Math.floor(Number(form.defaultCapacity));
    if (!capacity || capacity < 1) found.defaultCapacity = "Enter a number of 1 or more.";
    setErrors(found);
    if (Object.keys(found).length > 0) {
      showToast("Please fix the highlighted fields.", "error");
      return;
    }
    const email = form.contactEmail.trim().toLowerCase();
    onUpdateOrganization(organization.id, {
      logo: form.logo,
      cover: form.cover,
      name: form.name.trim(),
      type: form.type,
      bio: form.bio.trim(),
      website: form.website.trim(),
      instagram: form.instagram.trim(),
      eventTypes: form.eventTypes,
      contactEmail: email,
      emailVerified: email === organization.contactEmail ? organization.emailVerified : false,
      phone: form.phone.trim(),
      phoneVerified: form.phone.trim() === (organization.phone || "") ? organization.phoneVerified : false,
      address: form.address.trim(),
      postcode: form.postcode.trim(),
      defaultCapacity: capacity,
      legalName: form.legalName.trim(),
      taxId: form.taxId.trim(),
      bank: { holder: form.payout.holder || form.legalName.trim(), name: form.payout.bank.trim(), rib: form.payout.rib.trim() },
      payoutSchedule: form.payout.schedule,
    });
    onUpdateUser(user.id, { firstName: form.name.trim() });
    showToast("Organization profile saved.");
  };

  const discard = () => {
    setForm(original);
    setErrors({});
  };

  const deactivate = () => {
    const upcoming = events.filter(
      (e) =>
        e.orgId === organization.id &&
        e.status === "published" &&
        isUpcoming(e) &&
        tickets.some((t) => t.eventId === e.id && t.status === "confirmed"),
    );
    if (upcoming.length > 0) {
      showToast(
        "Cancel your upcoming events with tickets first: " + upcoming.map((e) => e.title).join(", ") + ".",
        "error",
      );
      return;
    }
    if (window.confirm("Deactivate " + organization.name + "? Your events will be hidden and you will be signed out.")) {
      onDeactivate(organization.id);
      navigate("/", { replace: true });
    }
  };

  return (
    <div className="page settings-page">
      <SaveHeader title="Organization profile" dirty={dirty} onDiscard={discard} onSave={save}></SaveHeader>
      <div className="settings-layout">
        <SettingsNav sections={orgSettingsSections}></SettingsNav>
        <div className="settings-main">
          <OrgBrandingSection
            name={form.name}
            logo={form.logo}
            cover={form.cover}
            onChange={change}
            onError={(message) => showToast(message, "error")}
          ></OrgBrandingSection>
          <OrgDetailsSection form={form} organizationId={organization.organizationId} errors={errors} onChange={change}></OrgDetailsSection>
          <OrgContactSection
            form={form}
            errors={errors}
            emailVerified={form.contactEmail.trim().toLowerCase() === organization.contactEmail && Boolean(organization.emailVerified)}
            phoneVerified={form.phone.trim() === (organization.phone || "") && Boolean(organization.phoneVerified)}
            onChange={change}
          ></OrgContactSection>
          <OrgVerificationSection organization={organization} form={form} onChange={change}></OrgVerificationSection>
          <PayoutSection subtitle="Where your ticket revenue is sent." value={form.payout} onChange={changePayout}></PayoutSection>
          <SecuritySection
            subtitle="Keep your organization's account safe."
            twoStep={user.twoStep !== false}
            twoStepText="Ask for a code from your registered email when signing in."
            onChangePassword={onChangePassword}
            onToggleTwoStep={(on) => {
              onUpdateUser(user.id, { twoStep: on });
              showToast(on ? "Two-step verification is on." : "Two-step verification is off.");
            }}
          ></SecuritySection>
          <DangerSection
            id="deactivate"
            title="Deactivate organization"
            text="Hides your events and stops ticket sales. Upcoming events must be cancelled first."
            buttonLabel="Deactivate organization"
            onClick={deactivate}
          ></DangerSection>
        </div>
      </div>
    </div>
  );
}

export default Settings;
