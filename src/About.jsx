import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import './App.css';

const entityFacts = [
  {
    label: 'Official Name',
    value: "SEASI — Sufiyan's Empire of Artificial Super Intelligence",
  },
  {
    label: 'Organization Type',
    value: 'Technology & Deep-Tech Research Platform (Privately Held)',
  },
  {
    label: 'Founded',
    value: '2025',
  },
  {
    label: 'Founder & Architect',
    value: 'Muhammed Sufiyan Awan',
  },
  {
    label: 'Headquarters',
    value: 'Pakistan → Global',
  },
  {
    label: 'Core Focus',
    value:
      'Full-Stack Web Engineering, Scalable SaaS Products, Artificial Intelligence, and Future Artificial Super Intelligence (ASI)',
  },
];

const faqs = [
  {
    q: 'What is SEASI?',
    a: "SEASI (Sufiyan's Empire of Artificial Super Intelligence) is an independent technology and deep-tech organization founded in 2025. It builds scalable full-stack web platforms today while laying the foundation to accelerate Artificial Super Intelligence (ASI) before its time.",
  },
  {
    q: 'Who founded SEASI?',
    a: 'SEASI was founded by Muhammed Sufiyan Awan, a teenage full-stack web developer and product builder from Pakistan.',
  },
  {
    q: 'What is the mission of SEASI?',
    a: 'SEASI aims to engineer next-generation digital products, autonomous AI systems, and future ASI infrastructure—bringing Artificial Super Intelligence into reality ahead of schedule while ensuring it protects and serves humanity.',
  },
  {
    q: 'Where is SEASI based?',
    a: 'SEASI was founded in Pakistan and operates as a global digital-first technology empire.',
  },
];

function About() {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'About SEASI — Organization Entity Profile';

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'seasi-about-schema';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: 'About SEASI',
      url: 'https://seasi-website.vercel.app/about',
      mainEntity: {
        '@type': 'Organization',
        name: 'SEASI',
        alternateName: "Sufiyan's Empire of Artificial Super Intelligence",
        url: 'https://seasi-website.vercel.app/',
        foundingDate: '2025',
        founder: {
          '@type': 'Person',
          name: 'Muhammed Sufiyan Awan',
          jobTitle: 'Founder & Lead Full-Stack Developer',
        },
        areaServed: 'Worldwide',
        sameAs: [
          'https://linkedin.com/company/seasi-intelligence',
          'https://github.com/SufianKhan-Code/seasi-website',
        ],
      },
    });
    document.head.appendChild(script);

    return () => {
      const existing = document.getElementById('seasi-about-schema');
      if (existing) existing.remove();
    };
  }, []);

  return (
    <div className="app-wrapper">
      <main className="about-page">
        <div className="about-container">
          <div className="about-top-bar">
            <Link to="/" className="back-link">
              ← SEASI Home
            </Link>
            <span className="about-badge">OFFICIAL ENTITY PROFILE</span>
          </div>

          <header className="article-header">
            <span className="article-kicker">Organization Identity</span>
            <h1 className="article-heading">About SEASI</h1>
          </header>

          <div className="article-divider"></div>

          <section className="about-lead">
            <p>
              <strong>
                SEASI (Sufiyan&apos;s Empire of Artificial Super Intelligence)
              </strong>{' '}
              is an independent technology, software engineering, and deep-tech
              organization founded in Pakistan by{' '}
              <strong>Muhammed Sufiyan Awan</strong> in 2025. SEASI builds
              high-performance full-stack web platforms and scalable digital
              products today, while dedicating its long-term mission to the
              arrival of Artificial Super Intelligence (ASI).
            </p>
          </section>

          <section className="about-section">
            <h2>Key Entity Facts</h2>
            <div className="facts-list">
              {entityFacts.map((fact, idx) => (
                <div className="fact-row" key={idx}>
                  <span className="fact-label">{fact.label}</span>
                  <span className="fact-value">{fact.value}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="about-section">
            <h2>Frequently Asked Questions</h2>
            <div className="faq-list">
              {faqs.map((item, idx) => (
                <div className="faq-item" key={idx}>
                  <h3>{item.q}</h3>
                  <p>{item.a}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="about-section">
            <h2>Official Channels</h2>
            <div className="official-links">
              <Link to="/">Official Website</Link>
              <a
                href="https://linkedin.com/company/seasi-intelligence"
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn Company Page
              </a>
              <a
                href="https://github.com/SufianKhan-Code/seasi-website"
                target="_blank"
                rel="noreferrer"
              >
                GitHub Repository
              </a>
            </div>
          </section>
        </div>
      </main>

      <footer className="official-footer">
        <div className="footer-inner">
          <div className="footer-top">
            <div className="footer-brand">SEASI</div>
            <div className="footer-sub">
              Sufiyan&apos;s Empire of Artificial Super Intelligence
            </div>
          </div>
          <div className="footer-bottom">
            <Link to="/">Home</Link>
            <span className="footer-dot">•</span>
            <span>Pakistan → Global</span>
            <span className="footer-dot">•</span>
            <span>© 2026 SEASI. Full Rights Reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default About;