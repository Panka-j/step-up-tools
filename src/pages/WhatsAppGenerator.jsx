import { useMemo, useState } from "react";
import QRCode from "qrcode";
import PageHeader from "../components/PageHeader.jsx";
import Notice from "../components/Notice.jsx";
import { generateWhatsAppLink, validateWhatsAppNumber } from "../utils/whatsapp.js";

export default function WhatsAppGenerator() {
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("Hello! I would like to know more about your services.");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [qrData, setQrData] = useState("");

  const link = useMemo(() => {
    if (validateWhatsAppNumber(phone)) return "";
    try { return generateWhatsAppLink(phone, message); } catch { return ""; }
  }, [phone, message]);

  async function createLink(event) {
    event.preventDefault();
    const validation = validateWhatsAppNumber(phone);
    if (validation) { setError(validation); setQrData(""); return; }
    setError("");
    try {
      const generated = generateWhatsAppLink(phone, message);
      setQrData(await QRCode.toDataURL(generated, { width: 280, margin: 2, errorCorrectionLevel: "M" }));
    } catch (err) {
      setError(err.message || "Could not generate the QR code.");
    }
  }

  async function copyLink() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Clipboard access was blocked. Select and copy the link manually.");
    }
  }

  return (
    <>
      <PageHeader title="WhatsApp Link Generator" description="Create a direct WhatsApp chat link. Add a message if you want it to appear automatically when the chat opens." />
      <div className="tool-layout">
        <form className="panel form-panel" onSubmit={createLink}>
          <h2>Enter your details</h2>
          <label className="field">
            <span className="field-label">Phone number (with country code) *</span>
            <input value={phone} onChange={(e) => { setPhone(e.target.value); setError(""); setQrData(""); }} placeholder="e.g. 31612345678" inputMode="tel" autoComplete="tel" />
            <small className="field-hint">Digits only is recommended. Example: 31 for Netherlands, 91 for India. Do not add a leading + or 00.</small>
          </label>
          <label className="field">
            <span className="field-label">Pre-filled message (optional)</span>
            <textarea rows="5" maxLength="1000" value={message} onChange={(e) => { setMessage(e.target.value); setQrData(""); }} placeholder="Type the message..." />
            <small className="field-hint">{message.length}/1000 characters</small>
          </label>
          {error && <Notice type="error">{error}</Notice>}
          <button className="button button-primary button-full" type="submit">Generate link & QR code</button>
        </form>

        <section className="panel result-panel">
          <div className="panel-kicker">YOUR GENERATED LINK</div>
          <h2>Ready to share?</h2>
          {link ? (
            <>
              <div className="generated-url">{link}</div>
              <div className="button-row">
                <button className="button button-primary" type="button" onClick={copyLink}>{copied ? "Copied!" : "Copy link"}</button>
                <a className="button button-secondary" href={link} target="_blank" rel="noopener noreferrer">Open WhatsApp ↗</a>
              </div>
              <div className="qr-area">
                {qrData ? <img src={qrData} alt="QR code for the generated WhatsApp link" /> : <div className="qr-placeholder">QR code appears after you select “Generate link & QR code”.</div>}
              </div>
              {qrData && <a className="text-link" href={qrData} download="whatsapp-chat-qr.png">Download QR as PNG ↓</a>}
            </>
          ) : <div className="empty-state">Enter a valid phone number to see your WhatsApp link here.</div>}
          <Notice> This tool creates a link only. It does not send a message. The visitor must press Send inside WhatsApp.</Notice>
        </section>
      </div>
      <section className="explain-card"><h2>How it works</h2><ol><li>Enter the phone number with the country calling code.</li><li>Optionally write a message that should be pre-filled.</li><li>The tool builds a <code>wa.me</code> URL and encodes the message safely.</li><li>Copy the link or share its QR code.</li></ol></section>
    </>
  );
}
