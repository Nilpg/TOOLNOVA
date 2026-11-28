import './AboutPage.css';

export function AboutPage() {
  return (
    <div className="legal-page">
      <header className="legal-page__header">
        <div className="container">
          <h1 className="legal-page__title">About TOOLNOVA</h1>
          <p className="legal-page__meta">Building the universal toolkit for the web</p>
        </div>
      </header>
      <main className="legal-page__main">
        <div className="container">
          <article className="legal-page__content">
            <section className="legal-page__section">
              <h2>Our Mission</h2>
              <p>TOOLNOVA exists because we believe everyone deserves access to high-quality, privacy-respecting tools without barriers. No accounts, no subscriptions, no tracking, no file uploads — just tools that work, right in your browser.</p>
            </section>

            <section className="legal-page__section">
              <h2>Our Principles</h2>
              <ul className="legal-page__principles">
                <li>
                  <h3>Local-First</h3>
                  <p>Your data never leaves your device. All processing happens in your browser using WebAssembly and Web Workers.</p>
                </li>
                <li>
                  <h3>Free Forever</h3>
                  <p>No paywalls, no premium tiers, no usage limits. The tools are free because the web should be free.</p>
                </li>
                <li>
                  <h3>Privacy by Design</h3>
                  <p>No analytics, no tracking, no cookies (except theme preference), no accounts. We literally cannot see your data.</p>
                </li>
                <li>
                  <h3>Standards-Based</h3>
                  <p>Built on open web standards — WebAssembly, Web Workers, Canvas, WebGL, File API. No plugins, no proprietary formats.</p>
                </li>
                <li>
                  <h3>Accessible</h3>
                  <p>WCAG 2.2 AA target. Keyboard navigation, screen reader support, reduced motion, high contrast.</p>
                </li>
                <li>
                  <h3>Global</h3>
                  <p>International formats, currencies, time zones, RTL support. The web is worldwide — our tools should be too.</p>
                </li>
              </ul>
            </section>

            <section className="legal-page__section">
              <h2>Technology Stack</h2>
              <div className="legal-page__tech-grid">
                <div className="legal-page__tech-item">
                  <h4>Frontend</h4>
                  <p>React 18, TypeScript 5, Vite 5, React Router 6</p>
                </div>
                <div className="legal-page__tech-item">
                  <h4>3D & Animation</h4>
                  <p>Three.js, React Three Fiber, Drei, GSAP, Framer Motion</p>
                </div>
                <div className="legal-page__tech-item">
                  <h4>Processing</h4>
                  <p>Web Workers, WebAssembly (pdf-lib, ffmpeg.wasm, onnxruntime-web)</p>
                </div>
                <div className="legal-page__tech-item">
                  <h4>Styling</h4>
                  <p>CSS Custom Properties (Design Tokens), CSS Modules</p>
                </div>
                <div className="legal-page__tech-item">
                  <h4>Testing</h4>
                  <p>Vitest, React Testing Library, Playwright</p>
                </div>
                <div className="legal-page__tech-item">
                  <h4>Hosting</h4>
                  <p>Cloudflare Pages (static + edge functions)</p>
                </div>
              </div>
            </section>

            <section className="legal-page__section">
              <h2>Open Source</h2>
              <p>Core processing engines are open source. We believe transparency builds trust. You can audit the code that runs on your machine.</p>
              <ul>
                <li><strong>pdf-lib</strong> — PDF manipulation (MIT License)</li>
                <li><strong>pdfjs-dist</strong> — PDF rendering (Apache 2.0)</li>
                <li><strong>ffmpeg.wasm</strong> — Video/audio processing (MIT License)</li>
                <li><strong>onnxruntime-web</strong> — AI models in browser (MIT License)</li>
                <li><strong>qrcode</strong> — QR code generation (MIT License)</li>
              </ul>
            </section>

            <section className="legal-page__section">
              <h2>Contact & Links</h2>
              <div className="legal-page__contact-grid">
                <a href="https://github.com/toolnova/toolnova" className="legal-page__contact-card" target="_blank" rel="noopener noreferrer">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.536-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
                  <span>GitHub Repository</span>
                </a>
                <a href="https://github.com/toolnova/toolnova/issues" className="legal-page__contact-card" target="_blank" rel="noopener noreferrer">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
                  <span>Issue Tracker</span>
                </a>
                <a href="mailto:hello@toolnova.dev" className="legal-page__contact-card">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  <span>Email Us</span>
                </a>
              </div>
            </section>

            <section className="legal-page__section">
              <h2>Acknowledgments</h2>
              <p>TOOLNOVA stands on the shoulders of giants. Special thanks to the maintainers and communities of:</p>
              <ul>
                <li>React, Vite, TypeScript teams</li>
                <li>Three.js, React Three Fiber, Drei communities</li>
                <li>pdf-lib, pdf.js, ffmpeg.wasm, onnxruntime-web authors</li>
                <li>Cloudflare Pages for incredible free hosting</li>
                <li>Google Fonts for Inter & JetBrains Mono</li>
                <li>The open source community at large</li>
              </ul>
            </section>
          </article>
        </div>
      </main>
    </div>
  );
}