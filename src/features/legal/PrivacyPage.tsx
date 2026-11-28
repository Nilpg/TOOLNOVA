import './PrivacyPage.css';

const PRIVACY_SECTIONS = [
  {
    id: 'overview',
    title: 'Overview',
    content: `TOOLNOVA ("we", "our", "us") is committed to protecting your privacy. This Privacy Policy explains how we handle information when you use our tools at toolnova.pages.dev (the "Service").

The fundamental principle of TOOLNOVA is simple: your data never leaves your device. All processing happens locally in your browser using WebAssembly, Web Workers, and standard browser APIs. We do not collect, store, transmit, or have access to your files or data.`,
  },
  {
    id: 'data-collection',
    title: 'Information We Do Not Collect',
    content: `We do not collect:
- Personal identifiable information (name, email, IP address)
- Files, documents, images, videos, or any content you process
- Usage analytics, tracking data, or behavioral metrics
- Account credentials (we have no accounts)
- Cookies or local storage data (except for your theme preference)
- Device fingerprints or advertising identifiers`,
  },
  {
    id: 'local-processing',
    title: 'Local-First Processing',
    content: `All tools run entirely in your browser:
- File operations use the File API and Blob URLs
- Computations use WebAssembly (WASM) modules loaded from our CDN
- Heavy processing runs in Web Workers to keep the UI responsive
- No data is sent to our servers for processing
- Results are generated as Blob objects and downloaded via object URLs
- Object URLs are revoked immediately after download`,
  },
  {
    id: 'third-party',
    title: 'Third-Party Services',
    content: `We do not integrate third-party analytics, tracking, advertising, or social media services. The only network requests made by the application are:
- Initial HTML/CSS/JS bundle loading from our CDN (Cloudflare Pages)
- WebAssembly module loading for specific tools (e.g., pdf-lib, ffmpeg.wasm)
- Font loading from Google Fonts (Inter, JetBrains Mono) — loaded with preconnect and cross-origin policies
- Favicon and manifest loading

These requests contain no user data.`,
  },
  {
    id: 'storage',
    title: 'Local Storage',
    content: `We use browser localStorage only for:
- Theme preference (light/dark/system) — key: "toolnova-theme"
- No other data is stored locally by our application

You can clear this at any time via browser settings.`,
  },
  {
    id: 'security',
    title: 'Security Measures',
    content: `We implement industry-standard security practices:
- HTTPS everywhere via Cloudflare Pages (TLS 1.3)
- Content Security Policy (CSP) headers restricting resource loading
- X-Frame-Options: DENY to prevent clickjacking
- X-Content-Type-Options: nosniff
- Referrer-Policy: strict-origin-when-cross-origin
- Permissions-Policy restricting browser features
- Subresource Integrity (SRI) for external fonts
- No inline scripts or styles in production builds`,
  },
  {
    id: 'children',
    title: 'Children\'s Privacy',
    content: `TOOLNOVA is not directed at children under 13. We do not knowingly collect personal information from children. Since we collect no personal information at all, this is inherently satisfied.`,
  },
  {
    id: 'changes',
    title: 'Changes to This Policy',
    content: `We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated "Last Updated" date. Continued use of the Service after changes constitutes acceptance.`,
  },
  {
    id: 'contact',
    title: 'Contact',
    content: `If you have questions about this Privacy Policy, please open an issue on our GitHub repository or contact us through the channels listed on our About page.`,
  },
];

export function PrivacyPage() {
  return (
    <div className="legal-page">
      <header className="legal-page__header">
        <div className="container">
          <h1 className="legal-page__title">Privacy Policy</h1>
          <p className="legal-page__meta">Last Updated: November 29, 2026</p>
        </div>
      </header>
      <main className="legal-page__main">
        <div className="container">
          <nav className="legal-page__toc" aria-label="Table of Contents">
            <h2>Contents</h2>
            <ul>
              {PRIVACY_SECTIONS.map(section => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>{section.title}</a>
                </li>
              ))}
            </ul>
          </nav>
          <article className="legal-page__content">
            {PRIVACY_SECTIONS.map(section => (
              <section key={section.id} id={section.id} className="legal-page__section">
                <h2>{section.title}</h2>
                <div className="legal-page__section-content">
                  {section.content.split('\n\n').map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </article>
        </div>
      </main>
    </div>
  );
}