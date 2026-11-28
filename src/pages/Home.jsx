import ToolCard from "../components/ToolCard.jsx";

const tools = [
  {
    icon: "✆",
    title: "WhatsApp Link Generator",
    description: "Create a click-to-chat link with an optional pre-filled message and downloadable QR code.",
    to: "/tools/whatsapp-link-generator",
    tag: "Quick utility"
  },
  {
    icon: "▤",
    title: "Invoice & Quotation Generator",
    description: "Enter business and customer details, add line items, calculate tax and download a PDF.",
    to: "/tools/invoice-generator",
    tag: "Business tool"
  },
  {
    icon: "↗",
    title: "UTM Link Builder",
    description: "Add campaign tracking parameters to a website URL and save your recent campaign links.",
    to: "/tools/utm-builder",
    tag: "Marketing tool"
  }
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <span className="eyebrow">SIMPLE TOOLS. REAL SOLUTIONS.</span>
        <h1>Small tools that make <span>work easier.</span></h1>
        <p>Free online utilities for businesses, freelancers and marketers. No account required for the basic tools.</p>
        <a className="button button-primary" href="#tools">Explore tools <span aria-hidden="true">↓</span></a>
      </section>
      <section id="tools" className="section-block">
        <div className="section-title">
          <div><span className="eyebrow">GET STARTED</span><h2>Choose a tool</h2></div>
          <p>All processing happens in your browser in this initial version.</p>
        </div>
        <div className="tool-grid">
          {tools.map((tool) => <ToolCard key={tool.to} {...tool} />)}
        </div>
      </section>
      <section className="privacy-strip">
        <span className="privacy-icon">✓</span>
        <div><strong>Designed to be simple</strong><p>The MVP does not send your form data to a StepUp server. Invoice drafts and UTM history are stored in this browser only.</p></div>
      </section>
    </>
  );
}
