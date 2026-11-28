import { readImage } from "../../utils";
import Icon from "../common/Icon";

/* ImageButton — "Change photo / logo / cover" pill that opens the file picker and returns the picture. */
function ImageButton({ label, onPick, onError, className }) {
  return (
    <label className={"btn btn-outline btn-sm " + (className || "")}>
      <Icon name="pencil" size={13}></Icon> {label}
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        hidden
        onChange={(e) => {
          readImage(e.target.files[0], onPick, onError);
          e.target.value = "";
        }}
      />
    </label>
  );
}

export default ImageButton;
