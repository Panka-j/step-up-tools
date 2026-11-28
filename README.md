# StepUp Free Tools

A React + Vite browser-based MVP containing:
1. WhatsApp Link Generator
2. Invoice & Quotation Generator
3. UTM Link Builder

## Requirements
- Node.js 18 or newer
- npm

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (normally http://localhost:5173).

## Production build
```bash
npm run build
npm run preview
```
The production website is generated in `dist/`.

## Project structure
```text
stepup-tools/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── components/
    │   ├── Field.jsx
    │   ├── Footer.jsx
    │   ├── Navbar.jsx
    │   ├── Notice.jsx
    │   ├── PageHeader.jsx
    │   └── ToolCard.jsx
    ├── pages/
    │   ├── Home.jsx
    │   ├── InvoiceGenerator.jsx
    │   ├── NotFound.jsx
    │   ├── UTMBuilder.jsx
    │   └── WhatsAppGenerator.jsx
    ├── utils/
    │   ├── invoice.js
    │   ├── utm.js
    │   └── whatsapp.js
    ├── App.jsx
    ├── main.jsx
    └── styles.css
```

## Important behaviour and limitations
- WhatsApp: the link opens a chat. It never sends a message automatically. The user must press Send in WhatsApp.
- Invoice: calculations and PDF generation run in the browser. The draft is saved in localStorage on the current browser/device. This is a general invoice/quotation document maker, not a country-specific tax compliance product.
- UTM: creates tagged links and saves the latest 10 links in localStorage. It does not collect visits or configure Google Analytics.
- No backend or database is needed for this MVP.
- Do not put secrets or private API keys in this frontend project.

## Before production
- Replace the generic branding with approved StepUp brand assets and design tokens.
- Confirm whether these pages should be hosted as `/tools/...` within the existing StepUp website or on a separate subdomain.
- Configure SPA route fallback on the hosting provider so direct visits to nested routes work.
- For stronger SEO, use prerendering or server-side rendering, unique page metadata, canonical URLs, and useful explanatory content/FAQs on each tool page.
- Add tests for URL validation, tax calculations, edge cases and PDF output.
- Have country-specific invoice/tax fields reviewed before claiming legal compliance.
