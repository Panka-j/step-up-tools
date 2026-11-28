import { useEffect, useMemo, useState } from "react";
import PageHeader from "../components/PageHeader.jsx";
import Notice from "../components/Notice.jsx";
import { calculateInvoice, DEFAULT_INVOICE, formatMoney, loadInvoiceDraft, saveInvoiceDraft } from "../utils/invoice.js";

const CURRENCIES = ["EUR", "USD", "INR", "GBP", "CAD", "AUD", "AED"];

export default function InvoiceGenerator() {
  const [invoice, setInvoice] = useState(() => loadInvoiceDraft());
  const [saved, setSaved] = useState(false);
  const totals = useMemo(() => calculateInvoice(invoice), [invoice]);

  useEffect(() => {
    try { saveInvoiceDraft(invoice); setSaved(true); }
    catch { setSaved(false); }
  }, [invoice]);

  function update(field, value) {
    setInvoice((current) => ({ ...current, [field]: value }));
  }

  function updateItem(id, field, value) {
    setInvoice((current) => ({
      ...current,
      items: current.items.map((item) => item.id === id ? { ...item, [field]: value } : item)
    }));
  }

  function addItem() {
    setInvoice((current) => ({
      ...current,
      items: [...current.items, { id: crypto.randomUUID(), description: "", quantity: 1, price: 0 }]
    }));
  }

  function removeItem(id) {
    setInvoice((current) => ({
      ...current,
      items: current.items.length > 1 ? current.items.filter((item) => item.id !== id) : current.items
    }));
  }

  function resetDraft() {
    const fresh = { ...DEFAULT_INVOICE, invoiceNumber: `INV-${Date.now().toString().slice(-6)}`, items: [{ id: crypto.randomUUID(), description: "", quantity: 1, price: 0 }] };
    setInvoice(fresh);
  }

  async function downloadPDF() {
    if (!invoice.businessName.trim() || !invoice.customerName.trim()) {
      alert("Please enter at least your business name and customer name before downloading.");
      return;
    }
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const left = 18;
    const right = 192;
    let y = 20;
    const money = (value) => formatMoney(value, invoice.currency, true);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text(invoice.documentType.toUpperCase(), left, y);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Number: ${invoice.invoiceNumber || "—"}`, right, y, { align: "right" });
    y += 12;

    doc.setFont("helvetica", "bold"); doc.text(invoice.businessName, left, y);
    doc.setFont("helvetica", "normal"); y += 6;
    const businessLines = doc.splitTextToSize([invoice.businessEmail, invoice.businessAddress].filter(Boolean).join("\n"), 78);
    if (businessLines.length) { doc.text(businessLines, left, y); y += businessLines.length * 5; }

    doc.setFont("helvetica", "bold"); doc.text("BILL TO", 112, 32);
    doc.setFont("helvetica", "normal");
    doc.text(doc.splitTextToSize([invoice.customerName, invoice.customerEmail, invoice.customerAddress].filter(Boolean).join("\n"), 78), 112, 38);

    y = Math.max(y + 10, 64);
    doc.setFontSize(9);
    doc.text(`Issue date: ${invoice.issueDate || "—"}`, left, y);
    doc.text(`Due date: ${invoice.dueDate || "—"}`, 75, y);
    y += 10;

    doc.setFillColor(239, 243, 248); doc.rect(left, y - 5, right - left, 9, "F");
    doc.setFont("helvetica", "bold");
    doc.text("Description", left + 2, y);
    doc.text("Qty", 125, y, { align: "right" });
    doc.text("Unit price", 158, y, { align: "right" });
    doc.text("Amount", right - 2, y, { align: "right" });
    y += 8;
    doc.setFont("helvetica", "normal");

    invoice.items.forEach((item) => {
      const description = doc.splitTextToSize(item.description || "Item", 90);
      const rowHeight = Math.max(7, description.length * 5);
      if (y + rowHeight > 265) { doc.addPage(); y = 20; }
      doc.text(description, left + 2, y);
      doc.text(String(Number(item.quantity) || 0), 125, y, { align: "right" });
      doc.text(money(Number(item.price) || 0), 158, y, { align: "right" });
      doc.text(money((Number(item.quantity) || 0) * (Number(item.price) || 0)), right - 2, y, { align: "right" });
      y += rowHeight + 2;
      doc.setDrawColor(225, 230, 236); doc.line(left, y - 2, right, y - 2);
    });

    y += 5;
    const summary = [
      ["Subtotal", totals.subtotal],
      ["Discount", -totals.discount],
      [`Tax (${Number(invoice.taxRate) || 0}%)`, totals.tax],
      ["TOTAL", totals.total]
    ];
    summary.forEach(([label, value], index) => {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.setFont("helvetica", index === 3 ? "bold" : "normal");
      doc.text(label, 140, y, { align: "right" });
      doc.text(money(value), right - 2, y, { align: "right" });
      y += 7;
    });

    y += 7;
    if (invoice.paymentTerms) {
      doc.setFont("helvetica", "bold"); doc.text("Payment terms", left, y); y += 5;
      doc.setFont("helvetica", "normal");
      const lines = doc.splitTextToSize(invoice.paymentTerms, 170); doc.text(lines, left, y); y += lines.length * 5 + 4;
    }
    if (invoice.notes) {
      doc.setFont("helvetica", "bold"); doc.text("Notes", left, y); y += 5;
      doc.setFont("helvetica", "normal");
      doc.text(doc.splitTextToSize(invoice.notes, 170), left, y);
    }
    const safeName = (invoice.invoiceNumber || "document").replace(/[^a-z0-9-_]/gi, "_");
    doc.save(`${safeName}.pdf`);
  }

  return (
    <>
      <PageHeader title="Invoice & Quotation Generator" description="Create a simple invoice or quotation, calculate totals and download a PDF. Your draft is saved in this browser." />
      <div className="invoice-toolbar">
        <span className="save-status">{saved ? "✓ Draft saved locally" : "Draft could not be saved"}</span>
        <button className="button button-ghost" type="button" onClick={resetDraft}>Start a new document</button>
      </div>
      <div className="invoice-layout">
        <form className="panel invoice-form" onSubmit={(e) => e.preventDefault()}>
          <div className="form-section">
            <h2>Document settings</h2>
            <div className="field-grid">
              <label className="field"><span className="field-label">Document type</span><select value={invoice.documentType} onChange={(e) => update("documentType", e.target.value)}><option>Invoice</option><option>Quotation</option></select></label>
              <label className="field"><span className="field-label">Currency</span><select value={invoice.currency} onChange={(e) => update("currency", e.target.value)}>{CURRENCIES.map((currency) => <option key={currency}>{currency}</option>)}</select></label>
              <label className="field"><span className="field-label">Document number</span><input value={invoice.invoiceNumber} onChange={(e) => update("invoiceNumber", e.target.value)} /></label>
              <label className="field"><span className="field-label">Issue date</span><input type="date" value={invoice.issueDate} onChange={(e) => update("issueDate", e.target.value)} /></label>
              <label className="field"><span className="field-label">Due date</span><input type="date" value={invoice.dueDate} onChange={(e) => update("dueDate", e.target.value)} /></label>
            </div>
          </div>
          <div className="form-section">
            <h2>Your business</h2>
            <div className="field-grid">
              <label className="field"><span className="field-label">Business / freelancer name *</span><input value={invoice.businessName} onChange={(e) => update("businessName", e.target.value)} placeholder="Your Company" /></label>
              <label className="field"><span className="field-label">Business email</span><input type="email" value={invoice.businessEmail} onChange={(e) => update("businessEmail", e.target.value)} placeholder="hello@example.com" /></label>
              <label className="field field-wide"><span className="field-label">Business address</span><textarea rows="2" value={invoice.businessAddress} onChange={(e) => update("businessAddress", e.target.value)} /></label>
            </div>
          </div>
          <div className="form-section">
            <h2>Customer details</h2>
            <div className="field-grid">
              <label className="field"><span className="field-label">Customer name *</span><input value={invoice.customerName} onChange={(e) => update("customerName", e.target.value)} placeholder="Client / Company name" /></label>
              <label className="field"><span className="field-label">Customer email</span><input type="email" value={invoice.customerEmail} onChange={(e) => update("customerEmail", e.target.value)} /></label>
              <label className="field field-wide"><span className="field-label">Billing address</span><textarea rows="2" value={invoice.customerAddress} onChange={(e) => update("customerAddress", e.target.value)} /></label>
            </div>
          </div>
          <div className="form-section">
            <div className="section-title compact"><div><h2>Products / services</h2><p>Add one row for each service or product.</p></div><button className="button button-secondary button-small" type="button" onClick={addItem}>+ Add item</button></div>
            <div className="line-items">
              {invoice.items.map((item, index) => <div className="line-item" key={item.id}>
                <label className="field"><span className="field-label">Description {index + 1}</span><input value={item.description} onChange={(e) => updateItem(item.id, "description", e.target.value)} placeholder="Service or product" /></label>
                <label className="field"><span className="field-label">Qty</span><input type="number" min="0" step="0.01" value={item.quantity} onChange={(e) => updateItem(item.id, "quantity", e.target.value)} /></label>
                <label className="field"><span className="field-label">Unit price</span><input type="number" min="0" step="0.01" value={item.price} onChange={(e) => updateItem(item.id, "price", e.target.value)} /></label>
                <button className="remove-item" type="button" onClick={() => removeItem(item.id)} aria-label={`Remove item ${index + 1}`} disabled={invoice.items.length === 1}>×</button>
              </div>)}
            </div>
          </div>
          <div className="form-section">
            <h2>Tax, discount & notes</h2>
            <div className="field-grid">
              <label className="field"><span className="field-label">Tax rate (%)</span><input type="number" min="0" max="100" step="0.01" value={invoice.taxRate} onChange={(e) => update("taxRate", e.target.value)} /></label>
              <label className="field"><span className="field-label">Discount (amount)</span><input type="number" min="0" step="0.01" value={invoice.discount} onChange={(e) => update("discount", e.target.value)} /></label>
              <label className="field field-wide"><span className="field-label">Payment terms</span><textarea rows="2" value={invoice.paymentTerms} onChange={(e) => update("paymentTerms", e.target.value)} /></label>
              <label className="field field-wide"><span className="field-label">Notes</span><textarea rows="2" value={invoice.notes} onChange={(e) => update("notes", e.target.value)} /></label>
            </div>
          </div>
          <button className="button button-primary button-full" type="button" onClick={downloadPDF}>Download {invoice.documentType} PDF</button>
        </form>

        <aside className="panel invoice-preview">
          <div className="preview-top"><span className="panel-kicker">LIVE PREVIEW</span><span className="preview-label">A4 document</span></div>
          <div className="paper">
            <div className="paper-header"><div><h2>{invoice.businessName || "Your Business"}</h2><p>{invoice.businessEmail || "business@email.com"}<br />{invoice.businessAddress || "Business address"}</p></div><strong>{invoice.documentType.toUpperCase()}</strong></div>
            <div className="paper-meta"><div><b>BILL TO</b><p>{invoice.customerName || "Customer name"}<br />{invoice.customerEmail}<br />{invoice.customerAddress}</p></div><div><b>DOCUMENT DETAILS</b><p>No: {invoice.invoiceNumber}<br />Issued: {invoice.issueDate || "—"}<br />Due: {invoice.dueDate || "—"}</p></div></div>
            <table className="preview-table"><thead><tr><th>Description</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead><tbody>{invoice.items.map((item) => <tr key={item.id}><td>{item.description || "Item"}</td><td>{Number(item.quantity) || 0}</td><td>{formatMoney(Number(item.price) || 0, invoice.currency)}</td><td>{formatMoney((Number(item.quantity) || 0) * (Number(item.price) || 0), invoice.currency)}</td></tr>)}</tbody></table>
            <div className="paper-totals"><div><span>Subtotal</span><b>{formatMoney(totals.subtotal, invoice.currency)}</b></div><div><span>Discount</span><b>−{formatMoney(totals.discount, invoice.currency)}</b></div><div><span>Tax ({Number(invoice.taxRate) || 0}%)</span><b>{formatMoney(totals.tax, invoice.currency)}</b></div><div className="grand-total"><span>Total</span><b>{formatMoney(totals.total, invoice.currency)}</b></div></div>
            <div className="paper-notes"><b>Payment terms</b><p>{invoice.paymentTerms}</p><b>Notes</b><p>{invoice.notes}</p></div>
            <div className="paper-thanks">Thank you for your business.</div>
          </div>
          <Notice>Check the PDF before sending it to a customer. Tax and invoice rules differ by country; this is a general document maker, not a tax or legal compliance service.</Notice>
        </aside>
      </div>
    </>
  );
}
