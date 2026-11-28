export function normalizeWhatsAppNumber(value) {
  // wa.me expects digits only, including the country calling code.
  return String(value ?? "").replace(/\D/g, "");
}

export function validateWhatsAppNumber(value) {
  const number = normalizeWhatsAppNumber(value);
  if (!number) return "Enter a phone number with its country calling code.";
  if (number.length < 7 || number.length > 15) {
    return "Use 7–15 digits, including the country calling code. Do not include a local trunk prefix.";
  }
  if (number.startsWith("0")) {
    return "Do not start with 0. Include the country calling code instead (for example, 31 or 91).";
  }
  return "";
}

export function generateWhatsAppLink(phone, message = "") {
  const error = validateWhatsAppNumber(phone);
  if (error) throw new Error(error);

  const number = normalizeWhatsAppNumber(phone);
  const trimmedMessage = String(message ?? "").trim();
  const query = trimmedMessage ? `?text=${encodeURIComponent(trimmedMessage)}` : "";
  return `https://wa.me/${number}${query}`;
}
