import Avatar from "../common/Avatar";
import ImageButton from "./ImageButton";
import SettingsSection from "./SettingsSection";

/* ProfilePhotoSection — round profile photo with Change photo / Remove. */
function ProfilePhotoSection({ name, photo, onChange, onError }) {
  return (
    <SettingsSection id="photo" title="Profile photo" subtitle="Shown on your bookings and reviews.">
      <div className="org-logo-row">
        <Avatar name={name} size={72} photo={photo}></Avatar>
        <ImageButton label="Change photo" onPick={onChange} onError={onError}></ImageButton>
        {photo && (
          <button type="button" className="btn btn-outline btn-danger btn-sm" onClick={() => onChange("")}>
            Remove
          </button>
        )}
      </div>
      <p className="field-hint">JPG or PNG, square, at least 400 × 400 px.</p>
    </SettingsSection>
  );
}

export default ProfilePhotoSection;
