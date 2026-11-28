const REQUIRED_FIELDS = ["source", "medium", "campaign"];

export function validateWebsiteUrl(value) {
  try {
    const url = new URL(String(value).trim());
    if (!["http:", "https:"].includes(url.protocol)) return "Use a valid HTTP or HTTPS website URL.";
    return "";
  } catch {
    return "Enter a complete URL, including https://";
  }
}

export function generateUTMUrl({ websiteUrl, source, medium, campaign, term = "", content = "" }) {
  const urlError = validateWebsiteUrl(websiteUrl);
  if (urlError) throw new Error(urlError);

  for (const field of REQUIRED_FIELDS) {
    if (!String({ source, medium, campaign }[field] ?? "").trim()) {
      throw new Error(`${field[0].toUpperCase()}${field.slice(1)} is required.`);
    }
  }

  const url = new URL(websiteUrl.trim());
  url.searchParams.set("utm_source", source.trim());
  url.searchParams.set("utm_medium", medium.trim());
  url.searchParams.set("utm_campaign", campaign.trim());
  if (term.trim()) url.searchParams.set("utm_term", term.trim());
  else url.searchParams.delete("utm_term");
  if (content.trim()) url.searchParams.set("utm_content", content.trim());
  else url.searchParams.delete("utm_content");
  return url.toString();
}

export function readUTMHistory() {
  try {
    const parsed = JSON.parse(localStorage.getItem("stepup-utm-history") || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUTMHistory(entry) {
  const history = readUTMHistory();
  const next = [entry, ...history.filter((item) => item.url !== entry.url)].slice(0, 10);
  localStorage.setItem("stepup-utm-history", JSON.stringify(next));
  return next;
}
