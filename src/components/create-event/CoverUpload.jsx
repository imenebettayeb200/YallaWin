import { useState } from "react";
import { photoLibrary } from "../../Data";
import { loadImageUrl, readImage } from "../../utils";
import Icon from "../common/Icon";

/*
 * CoverUpload — the cover photo of the event, fully editable:
 *  - drop a photo on the box or click "Upload" to browse your files
 *  - pick one of the suggested photos for the chosen category
 *  - paste an image link (Unsplash, Pexels, your website...)
 *  - with a photo: Change / Remove, and a slider to choose which part stays visible
 * Without a photo, the event gets a colourful cover drawn from its category.
 *
 *  value          the image (URL or uploaded picture), "" = none
 *  focus          0-100, vertical position of the photo (50 = centre)
 *  category       the event category (to suggest matching photos)
 *  onChange(image)        new photo chosen ("" = removed)
 *  onFocusChange(number)  slider moved
 */
function CoverUpload({ value, focus, category, onChange, onFocusChange, onError, disabled }) {
  const [dragOver, setDragOver] = useState(false);
  const [link, setLink] = useState("");
  const [linkError, setLinkError] = useState("");
  const [checking, setChecking] = useState(false);

  const position = Number.isFinite(Number(focus)) ? Number(focus) : 50;
  const suggestions = photoLibrary[category] || [];

  const handleFile = (file) => {
    readImage(file, onChange, onError);
  };

  const applyLink = () => {
    if (checking) return;
    setLinkError("");
    setChecking(true);
    loadImageUrl(
      link,
      (url) => {
        setChecking(false);
        setLink("");
        onChange(url);
      },
      (message) => {
        setChecking(false);
        setLinkError(message);
      },
    );
  };

  const dropProps = {
    onDragOver: (e) => {
      e.preventDefault();
      if (!disabled) setDragOver(true);
    },
    onDragLeave: () => setDragOver(false),
    onDrop: (e) => {
      e.preventDefault();
      setDragOver(false);
      if (!disabled) handleFile(e.dataTransfer.files[0]);
    },
  };

  const fileInput = (
    <input
      type="file"
      accept="image/png,image/jpeg,image/webp"
      hidden
      disabled={disabled}
      onChange={(e) => {
        handleFile(e.target.files[0]);
        e.target.value = "";
      }}
    />
  );

  return (
    <div className="cover-editor">
      <div className="cover-editor-head">
        <span className="field-label">Cover photo</span>
        {value && !disabled && <span className="cover-editor-tip">Drag a new photo on it to replace it</span>}
      </div>

      {value ? (
        <div className={dragOver ? "cover-preview drag" : "cover-preview"} {...dropProps}>
          <div
            className="cover-preview-img"
            style={{ backgroundImage: 'url("' + value + '")', backgroundPosition: "center " + position + "%" }}
            role="img"
            aria-label="Cover preview"
          ></div>
          {!disabled && (
            <div className="cover-preview-actions">
              <label className="cover-chip">
                <Icon name="upload" size={13}></Icon> Change
                {fileInput}
              </label>
              <button type="button" className="cover-chip" onClick={() => onChange("")}>
                <Icon name="trash" size={13}></Icon> Remove
              </button>
            </div>
          )}
        </div>
      ) : (
        <label className={dragOver ? "dropzone drag" : "dropzone"} {...dropProps}>
          <span className="dropzone-icon">
            <Icon name="image" size={18}></Icon>
          </span>
          <span className="dropzone-title">Drop a cover photo or browse</span>
          <span className="dropzone-hint">JPG, PNG or WebP · landscape 1600×1000 works best · optional</span>
          {fileInput}
        </label>
      )}

      {value && !disabled && (
        <label className="cover-focus">
          <span>
            <Icon name="sliders" size={13}></Icon> Photo position
          </span>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={position}
            onChange={(e) => onFocusChange(Number(e.target.value))}
            aria-label="Vertical position of the photo"
          />
          <span className="cover-focus-value">
            {position < 34 ? "Top" : position > 66 ? "Bottom" : "Centre"}
          </span>
        </label>
      )}

      {!disabled && (
        <div className="cover-tools">
          {suggestions.length > 0 && (
            <div className="cover-library">
              <p className="cover-tools-label">Suggested for {category}</p>
              <div className="cover-library-row">
                {suggestions.map((photo) => (
                  <button
                    key={photo.id}
                    type="button"
                    className={value === photo.url ? "cover-thumb selected" : "cover-thumb"}
                    style={{ backgroundImage: 'url("' + photo.url.replace("w=1600", "w=400") + '")' }}
                    onClick={() => onChange(photo.url)}
                    aria-label={"Use photo: " + photo.label}
                    title={photo.label}
                  >
                    {value === photo.url && (
                      <span className="cover-thumb-check">
                        <Icon name="check" size={12} strokeWidth={3}></Icon>
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="cover-link">
            <p className="cover-tools-label">Or paste an image link</p>
            <div className="cover-link-row">
              <input
                className={linkError ? "input input-error" : "input"}
                type="url"
                placeholder="https://images.unsplash.com/photo-…"
                value={link}
                onChange={(e) => {
                  setLink(e.target.value);
                  setLinkError("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    applyLink();
                  }
                }}
              />
              <button type="button" className="btn btn-outline btn-sm" onClick={applyLink} disabled={!link.trim() || checking}>
                {checking ? "Checking…" : "Use link"}
              </button>
            </div>
            {linkError && <span className="field-error">{linkError}</span>}
          </div>
        </div>
      )}
    </div>
  );
}

export default CoverUpload;
