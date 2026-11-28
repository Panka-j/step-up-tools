import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import WhatsAppGenerator from "./pages/WhatsAppGenerator.jsx";
import InvoiceGenerator from "./pages/InvoiceGenerator.jsx";
import UTMBuilder from "./pages/UTMBuilder.jsx";
import NotFound from "./pages/NotFound.jsx";

const TITLES = {
  "/": "StepUp Free Tools - WhatsApp, Invoice & UTM tools",
  "/tools/whatsapp-link-generator": "Free WhatsApp Link & QR Code Generator | StepUp",
  "/tools/invoice-generator": "Free Invoice & Quotation Generator (PDF) | StepUp",
  "/tools/utm-builder": "Free UTM Link Builder | StepUp"
};

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = TITLES[pathname] || "Page not found | StepUp Free Tools";
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tools/whatsapp-link-generator" element={<WhatsAppGenerator />} />
          <Route path="/tools/invoice-generator" element={<InvoiceGenerator />} />
          <Route path="/tools/utm-builder" element={<UTMBuilder />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
