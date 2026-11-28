import qrcode from "qrcode-generator";

/*
 * QrCode — a real, scannable QR code (made with the small "qrcode-generator" library).
 *  value  the text stored in the code (for a ticket: "YALLAWIN:YW-4807:evt-fabrika13:2")
 *  size   width/height in pixels
 * Drawn as one SVG path, so it stays sharp at any size (ticket, full-screen popup).
 */
function QrCode({ value, size }) {
  const qr = qrcode(0, "M"); /* 0 = choose the size automatically, "M" = 15% error correction */
  qr.addData(value || "YALLAWIN");
  qr.make();

  const count = qr.getModuleCount();
  let path = "";
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.isDark(row, col)) path += "M" + col + " " + row + "h1v1h-1z";
    }
  }

  return (
    <svg
      className="qr-code"
      width={size || 140}
      height={size || 140}
      viewBox={"0 0 " + count + " " + count}
      shapeRendering="crispEdges"
      role="img"
      aria-label={"QR code " + value}
    >
      <path d={path} fill="#0b0b12"></path>
    </svg>
  );
}

export default QrCode;
