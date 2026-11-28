import { useState } from "react";
import { formatFileSize, formatLongDate, maskTaxId } from "../../utils";
import Icon from "../common/Icon";
import FormInput from "./FormInput";
import SettingsSection from "./SettingsSection";

/* OrgVerificationSection — verified status (+ the documents sent), legal name and tax ID (hidden). */
function OrgVerificationSection({ organization, form, onChange }) {
  const [showDocs, setShowDocs] = useState(false);
  const [editTax, setEditTax] = useState(false);
  const documents = Object.values(organization.documents || {});

  return (
    <SettingsSection id="verification" title="Verification" subtitle="Verified organizations can sell paid tickets.">
      <div className={organization.verified ? "verify-box ok" : "verify-box"}>
        <div>
          <p className="strong">{organization.verified ? "Verified organization" : "Not verified yet"}</p>
          <p className="small">
            {organization.verified
              ? "Approved on " + formatLongDate(organization.approvedAt || organization.createdAt).replace(/^\w+, /, "")
              : "The YallaWin team checks your documents (usually within 24 h)."}
          </p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowDocs(!showDocs)} disabled={documents.length === 0}>
          {showDocs ? "Hide documents" : "View documents"}
        </button>
      </div>
      {showDocs && (
        <ul className="org-docs settings-docs">
          {documents.map((doc) => (
            <li key={doc.name}>
              <Icon name="file" size={13}></Icon> {doc.name} <span className="muted small">{formatFileSize(doc.size)}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="two-cols">
        <FormInput label="Legal name" value={form.legalName} onChange={(v) => onChange("legalName", v)}></FormInput>
        {editTax ? (
          <FormInput label="Tax ID" value={form.taxId} autoFocus onBlur={() => setEditTax(false)} onChange={(v) => onChange("taxId", v)}></FormInput>
        ) : (
          <label className="field">
            <span className="field-label">Tax ID</span>
            <span className="input masked">
              <span>{maskTaxId(form.taxId) || "Not added"}</span>
              <button type="button" className="link-blue link-button" onClick={() => setEditTax(true)}>
                Change
              </button>
            </span>
          </label>
        )}
      </div>
    </SettingsSection>
  );
}

export default OrgVerificationSection;
