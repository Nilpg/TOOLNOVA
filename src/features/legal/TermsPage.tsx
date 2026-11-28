import './TermsPage.css';

const TERMS_SECTIONS = [
  {
    id: 'acceptance',
    title: 'Acceptance of Terms',
    content: `By accessing and using TOOLNOVA ("the Service"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree, please do not use the Service.`,
  },
  {
    id: 'service-description',
    title: 'Service Description',
    content: `TOOLNOVA provides free online tools for document, image, video, audio, and data processing. All tools run locally in your browser. We reserve the right to modify, suspend, or discontinue any tool at any time without notice.`,
  },
  {
    id: 'license',
    title: 'License Grant',
    content: `We grant you a limited, non-exclusive, non-transferable, revocable license to use the Service for personal or commercial purposes. You may not:
- Reverse engineer, decompile, or disassemble the Service
- Use the Service for illegal or harmful activities
- Attempt to gain unauthorized access to our systems
- Scrape, crawl, or index the Service without permission
- Resell or redistribute the Service as your own`,
  },
  {
    id: 'user-content',
    title: 'Your Content',
    content: `You retain all rights to content you process using our tools. We do not claim ownership of your files, data, or output. You are solely responsible for ensuring you have the right to process any content you upload.`,
  },
  {
    id: 'disclaimer',
    title: 'Disclaimer of Warranties',
    content: `THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. WE DO NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED, ERROR-FREE, OR FREE OF HARMFUL COMPONENTS. RESULTS FROM TOOLS ARE PROVIDED FOR INFORMATIONAL PURPOSES ONLY AND SHOULD NOT BE RELIED UPON FOR CRITICAL DECISIONS WITHOUT INDEPENDENT VERIFICATION.`,
  },
  {
    id: 'limitation',
    title: 'Limitation of Liability',
    content: `TO THE MAXIMUM EXTENT PERMITTED BY LAW, TOOLNOVA SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING LOSS OF DATA, REVENUE, OR PROFITS, ARISING FROM YOUR USE OF THE SERVICE. OUR TOTAL LIABILITY SHALL NOT EXCEED THE AMOUNT YOU PAID FOR THE SERVICE (WHICH IS ZERO).`,
  },
  {
    id: 'indemnification',
    title: 'Indemnification',
    content: `You agree to indemnify and hold harmless TOOLNOVA from any claims, damages, or expenses (including legal fees) arising from your use of the Service, violation of these Terms, or infringement of any third-party rights.`,
  },
  {
    id: 'governing-law',
    title: 'Governing Law',
    content: `These Terms shall be governed by and construed in accordance with the laws of the jurisdiction where TOOLNOVA is operated, without regard to conflict of law principles.`,
  },
  {
    id: 'changes',
    title: 'Changes to Terms',
    content: `We may modify these Terms at any time. Changes will be posted on this page with an updated "Last Updated" date. Continued use constitutes acceptance of the new Terms.`,
  },
  {
    id: 'contact',
    title: 'Contact',
    content: `For questions about these Terms, please contact us through our GitHub repository or the channels listed on our About page.`,
  },
];

export function TermsPage() {
  return (
    <div className="legal-page">
      <header className="legal-page__header">
        <div className="container">
          <h1 className="legal-page__title">Terms of Service</h1>
          <p className="legal-page__meta">Last Updated: November 29, 2026</p>
        </div>
      </header>
      <main className="legal-page__main">
        <div className="container">
          <nav className="legal-page__toc" aria-label="Table of Contents">
            <h2>Contents</h2>
            <ul>
              {TERMS_SECTIONS.map(section => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>{section.title}</a>
                </li>
              ))}
            </ul>
          </nav>
          <article className="legal-page__content">
            {TERMS_SECTIONS.map(section => (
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