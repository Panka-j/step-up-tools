export const DEFAULT_INVOICE = {
  documentType: "Invoice",
  businessName: "",
  businessEmail: "",
  businessAddress: "",
  customerName: "",
  customerEmail: "",
  customerAddress: "",
  invoiceNumber: "INV-001",
  issueDate: new Date().toISOString().slice(0, 10),
  dueDate: "",
  currency: "EUR",
  taxRate: 0,
  discount: 0,
  notes: "Thank you for your business.",
  paymentTerms: "Payment due by the due date.",
  items: [{ id: "item-1", description: "Website development", quantity: 1, price: 500 }]
};

export function calculateInvoice(invoice) {
  const subtotal = invoice.items.reduce((sum, item) => {
    const quantity = Math.max(0, Number(item.quantity) || 0);
    const price = Math.max(0, Number(item.price) || 0);
    return sum + quantity * price;
  }, 0);
  const discount = Math.min(subtotal, Math.max(0, Number(invoice.discount) || 0));
  const taxableAmount = Math.max(0, subtotal - discount);
  const taxRate = Math.min(100, Math.max(0, Number(invoice.taxRate) || 0));
  const tax = taxableAmount * (taxRate / 100);
  const total = taxableAmount + tax;
  return { subtotal, discount, taxableAmount, tax, total };
}

export function formatMoney(amount, currency, forPdf = false) {
  // The PDF's built-in font cannot draw symbols like ₹ or د.إ, so the PDF uses the currency code (e.g. "INR 500.00").
  try {
    return new Intl.NumberFormat(forPdf ? "en-US" : undefined, {
      style: "currency",
      currency,
      currencyDisplay: forPdf ? "code" : "symbol",
      minimumFractionDigits: 2
    }).format(amount);
  } catch {
    return `${currency} ${Number(amount || 0).toFixed(2)}`;
  }
}

export function loadInvoiceDraft() {
  try {
    const saved = localStorage.getItem("stepup-invoice-draft");
    return saved ? { ...DEFAULT_INVOICE, ...JSON.parse(saved) } : DEFAULT_INVOICE;
  } catch {
    return DEFAULT_INVOICE;
  }
}

export function saveInvoiceDraft(invoice) {
  localStorage.setItem("stepup-invoice-draft", JSON.stringify(invoice));
}
