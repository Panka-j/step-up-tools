import { useState } from "react";
import QRCode from "qrcode";
import PageHeader from "../components/PageHeader.jsx";
import Notice from "../components/Notice.jsx";
import { generateUTMUrl, readUTMHistory, saveUTMHistory, validateWebsiteUrl } from "../utils/utm.js";

const initial = { websiteUrl: "", source: "", medium: "", campaign: "", term: "", content: "" };

export default function UTMBuilder() {
  const [form, setForm] = useState(initial);
  const [generatedUrl, setGeneratedUrl] = useState("");
  const [error, setError] = useState("");
  const [history, setHistory] = useState(() => readUTMHistory());
  const [copied, setCopied] = useState(false);
  const [qrData, setQrData] = useState("");

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
    setQrData("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const urlError = validateWebsiteUrl(form.websiteUrl);
    if (urlError) { setError(urlError); return; }
    try {
      const url = generateUTMUrl(form);
      const entry = { ...form, url, createdAt: new Date().toISOString() };
      setGeneratedUrl(url);
      setHistory(saveUTMHistory(entry));
      setQrData(await QRCode.toDataURL(url, { width: 240, margin: 2 }));
    } catch (err) {
      setError(err.message || "Could not build the campaign URL.");
    }
  }

  async function copyUrl(value = generatedUrl) {
    if (!value) return;
    try { await navigator.clipboard.writeText(value); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    catch { setError("Clipboard access was blocked. Select and copy the URL manually."); }
  }

  function clearHistory() {
    localStorage.removeItem("stepup-utm-history");
    setHistory([]);
  }

  const fields = [
    ["websiteUrl", "Website URL *", "https://example.com/pricing", "Paste the page you want people to visit."],
    ["source", "Campaign source *", "instagram", "Where the visitor comes from: instagram, google, newsletter."],
    ["medium", "Campaign medium *", "social", "The channel type: social, email, cpc."],
    ["campaign", "Campaign name *", "summer_sale", "The promotion or campaign name. Keep naming consistent."],
    ["term", "Campaign term (optional)", "running_shoes", "Often used for paid-search keywords."],
    ["content", "Campaign content (optional)", "story_ad", "Distinguishes ads or links in the same campaign."]
  ];

  return (
    <>
      <PageHeader title="UTM Link Builder" description="Add tracking parameters to a destination URL so analytics tools can identify the campaign source, medium and name." />
      <div className="tool-layout">
        <form className="panel form-panel" onSubmit={handleSubmit}>
          <h2>Campaign details</h2>
          {fields.map(([key, label, placeholder, hint]) => (
            <label className="field" key={key}>
              <span className="field-label">{label}</span>
              <input type={key === "websiteUrl" ? "url" : "text"} value={form[key]} onChange={(e) => update(key, e.target.value)} placeholder={placeholder} required={["websiteUrl", "source", "medium", "campaign"].includes(key)} />
              <small className="field-hint">{hint}</small>
            </label>
          ))}
          {error && <Notice type="error">{error}</Notice>}
          <button className="button button-primary button-full" type="submit">Build tracking URL</button>
        </form>
        <section className="panel result-panel">
          <div className="panel-kicker">GENERATED CAMPAIGN URL</div>
          <h2>Your tracking link</h2>
          {generatedUrl ? <>
            <div className="generated-url">{generatedUrl}</div>
            <button className="button button-primary" type="button" onClick={() => copyUrl()}>{copied ? "Copied!" : "Copy URL"}</button>
            <div className="qr-area">{qrData && <img src={qrData} alt="QR code for campaign URL" />}</div>
            {qrData && <a className="text-link" href={qrData} download="campaign-url-qr.png">Download QR as PNG ↓</a>}
          </> : <div className="empty-state">Fill in the required campaign fields and generate your URL.</div>}
          <Notice>UTM parameters label the link. This tool does not collect analytics or install tracking on your website. Analytics must be configured separately.</Notice>
        </section>
      </div>
      <section className="explain-card">
        <h2>What do the UTM fields mean?</h2>
        <div className="parameter-grid">
          <div><code>utm_source</code><p>Who sent the traffic, such as Instagram or Google.</p></div>
          <div><code>utm_medium</code><p>The channel, such as social, email or CPC.</p></div>
          <div><code>utm_campaign</code><p>The campaign or promotion name.</p></div>
          <div><code>utm_term</code><p>Optional keyword, often used for paid search.</p></div>
          <div><code>utm_content</code><p>Optional variation, such as a specific ad or button.</p></div>
        </div>
      </section>
      <section className="panel history-panel">
        <div className="history-heading"><div><span className="eyebrow">SAVED IN THIS BROWSER</span><h2>Recent campaign links</h2></div>{history.length > 0 && <button className="button button-ghost" onClick={clearHistory} type="button">Clear history</button>}</div>
        {history.length === 0 ? <p className="muted">Your last 10 generated links will appear here.</p> : <div className="history-list">{history.map((item) => <div className="history-item" key={item.url}><div><strong>{item.campaign}</strong><small>{item.source} / {item.medium}</small><code>{item.url}</code></div><button className="button button-secondary button-small" onClick={() => copyUrl(item.url)} type="button">Copy</button></div>)}</div>}
      </section>
    </>
  );
}
