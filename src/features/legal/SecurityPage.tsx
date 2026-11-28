import './SecurityPage.css';

const SECURITY_SECTIONS = [
  {
    id: 'overview',
    title: 'Security Overview',
    content: `TOOLNOVA is designed with security as a foundational principle, not an afterthought. Our local-first architecture means your data never travels to our servers, eliminating entire classes of security risks.`,
  },
  {
    id: 'architecture',
    title: 'Architecture Security',
    content: `**Client-Side Only Processing**: All tools execute in your browser using WebAssembly and Web Workers. No file uploads, no server-side processing, no data in transit to our infrastructure.

**No Database**: We do not operate a database. There is no user data to breach, leak, or expose.

**No Authentication System**: No accounts, no passwords, no session tokens, no OAuth flows. Nothing to compromise.

**Static Hosting**: The application is served as static assets from Cloudflare Pages with automatic HTTPS, DDoS protection, and edge caching.`,
  },
  {
    id: 'transport',
    title: 'Transport Security',
    content: `**HTTPS Everywhere**: All connections use TLS 1.3 via Cloudflare. HTTP is redirected to HTTPS.

**HSTS**: HTTP Strict Transport Security header with 1-year max-age, includeSubDomains, and preload.

**Certificate Transparency**: All certificates logged to public CT logs.`,
  },
  {
    id: 'headers',
    title: 'Security Headers',
    content: `The following headers are set on all responses:

\`\`\`
Content-Security-Policy: default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' https://cdn.jsdelivr.net https://unpkg.com; worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'self'; form-action 'self';
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
\`\`\``,
  },
  {
    id: 'csp',
    title: 'Content Security Policy Details',
    content: `Our CSP is designed to be strict while allowing necessary functionality:
- **default-src 'self'**: All resources from same origin only
- **script-src 'self' 'wasm-unsafe-eval'**: Scripts from self; wasm-unsafe-eval required for WebAssembly compilation
- **style-src 'self' 'unsafe-inline' https://fonts.googleapis.com**: Styles from self and Google Fonts (inline needed for CSS-in-JS or dynamic styles)
- **font-src 'self' https://fonts.gstatic.com**: Fonts from self and Google Fonts CDN
- **img-src 'self' data: blob:**: Images from self, data URLs, and blob URLs (for tool outputs)
- **connect-src 'self' https://cdn.jsdelivr.net https://unpkg.com**: Network requests to self and trusted CDNs for WASM modules
- **worker-src 'self' blob:**: Web Workers from self and blob URLs (for tool workers)
- **frame-ancestors 'none'**: Prevents embedding in iframes
- **base-uri 'self'**: Restricts <base> tag
- **form-action 'self'**: Forms can only submit to same origin`,
  },
  {
    id: 'dependencies',
    title: 'Dependency Security',
    content: `**Supply Chain**: All dependencies are locked via package-lock.json. We use \`npm audit\` in CI to detect vulnerabilities.

**Minimal Dependencies**: Only essential, well-maintained packages. No left-pad style micro-dependencies.

**WASM Modules**: WebAssembly modules (pdf-lib, ffmpeg.wasm, etc.) are loaded from trusted CDNs (jsdelivr, unpkg) with Subresource Integrity (SRI) hashes where possible.

**No Runtime Code Execution**: No \`eval()\`, \`Function()\` constructor, or dynamic code execution beyond WebAssembly.`,
  },
  {
    id: 'vulnerability',
    title: 'Vulnerability Reporting',
    content: `If you discover a security vulnerability, please report it responsibly:

1. **Do not** create a public issue
2. Email details to security@toolnova.dev (or open a private security advisory on GitHub)
3. Include steps to reproduce, impact assessment, and any proof-of-concept
4. We will acknowledge within 48 hours and provide a timeline for fix

We do not currently offer a bug bounty program but will credit reporters in our security hall of fame.`,
  },
  {
    id: 'incident',
    title: 'Incident Response',
    content: `In the event of a security incident:
1. Immediate containment and assessment
2. User notification within 72 hours if data exposure is confirmed (though our architecture makes this extremely unlikely)
3. Root cause analysis and public post-mortem
4. Preventive measures deployed`,
  },
];

export function SecurityPage() {
  return (
    <div className="legal-page">
      <header className="legal-page__header">
        <div className="container">
          <h1 className="legal-page__title">Security</h1>
          <p className="legal-page__meta">Last Updated: November 29, 2026</p>
        </div>
      </header>
      <main className="legal-page__main">
        <div className="container">
          <nav className="legal-page__toc" aria-label="Table of Contents">
            <h2>Contents</h2>
            <ul>
              {SECURITY_SECTIONS.map(section => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>{section.title}</a>
                </li>
              ))}
            </ul>
          </nav>
          <article className="legal-page__content">
            {SECURITY_SECTIONS.map(section => (
              <section key={section.id} id={section.id} className="legal-page__section">
                <h2>{section.title}</h2>
                <div className="legal-page__section-content">
                  {section.content.split('\n\n').map((paragraph, i) => {
                    if (paragraph.startsWith('```')) {
                      return <pre key={i}>{paragraph.replace(/```/g, '').trim()}</pre>;
                    }
                    return <p key={i}>{paragraph}</p>;
                  })}
                </div>
              </section>
            ))}
          </article>
        </div>
      </main>
    </div>
  );
}